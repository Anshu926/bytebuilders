import cv2
import numpy as np
import sys
import json
import os
import time

def compare_images(img1_path, img2_path, output_dir):
    # Load images
    img1 = cv2.imread(img1_path)
    img2 = cv2.imread(img2_path)

    if img1 is None or img2 is None:
        raise ValueError("One or both images could not be loaded.")

    # Resize to match img1
    img2 = cv2.resize(img2, (img1.shape[1], img1.shape[0]))

    # Convert to grayscale
    gray1 = cv2.cvtColor(img1, cv2.COLOR_BGR2GRAY)
    gray2 = cv2.cvtColor(img2, cv2.COLOR_BGR2GRAY)

    # Normalize intensity
    gray1 = cv2.normalize(gray1, None, 0, 255, cv2.NORM_MINMAX)
    gray2 = cv2.normalize(gray2, None, 0, 255, cv2.NORM_MINMAX)

    # 1. Absolute Difference
    diff = cv2.absdiff(gray1, gray2)

    # 2. Blur to remove noise
    diff_blur = cv2.GaussianBlur(diff, (5,5), 0)

    # 3. Threshold
    # Using 25 as threshold value as per user request
    _, thresh = cv2.threshold(diff_blur, 25, 255, cv2.THRESH_BINARY)

    # 4. Morphological cleaning
    kernel = np.ones((5,5), np.uint8)
    thresh = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel, iterations=2)
    thresh = cv2.dilate(thresh, kernel, iterations=1)

    # 5. Keep largest difference region (Mask)
    contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    mask = np.zeros_like(thresh)

    if len(contours) > 0:
        largest = max(contours, key=cv2.contourArea)
        cv2.drawContours(mask, [largest], -1, 255, -1)

    # 6. Solid Red Overlay
    overlay = img2.copy()
    red_mask = np.zeros_like(img2)
    red_mask[mask == 255] = [0, 0, 255] # BGR: Red

    output_overlay = cv2.addWeighted(overlay, 0.7, red_mask, 0.6, 0)

    # 7. Heatmap
    heatmap = cv2.applyColorMap(diff, cv2.COLORMAP_JET)

    # Save results
    timestamp = int(time.time() * 1000)
    
    diff_filename = f"diff_{timestamp}.jpg"
    mask_filename = f"mask_{timestamp}.jpg"
    overlay_filename = f"overlay_{timestamp}.jpg"
    heatmap_filename = f"heatmap_{timestamp}.jpg"

    diff_path = os.path.join(output_dir, diff_filename)
    mask_path = os.path.join(output_dir, mask_filename)
    overlay_path = os.path.join(output_dir, overlay_filename)
    heatmap_path = os.path.join(output_dir, heatmap_filename)

    cv2.imwrite(diff_path, diff)
    cv2.imwrite(mask_path, mask)
    cv2.imwrite(overlay_path, output_overlay)
    cv2.imwrite(heatmap_path, heatmap)

    return {
        "diff": diff_filename,
        "mask": mask_filename,
        "overlay": overlay_filename,
        "heatmap": heatmap_filename
    }

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(json.dumps({"error": "Usage: python compare_scans.py <img1_path> <img2_path>"}))
        sys.exit(1)

    img1_path = sys.argv[1]
    img2_path = sys.argv[2]
    
    # Ensure output directory exists
    # Assuming the script is called from backend root, so uploads/comparisons is reachable
    output_dir = os.path.join(os.getcwd(), 'uploads', 'comparisons')
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    try:
        results = compare_images(img1_path, img2_path, output_dir)
        print(json.dumps(results))
    except Exception as e:
        print(json.dumps({"error": str(e)}))
        sys.exit(1)
