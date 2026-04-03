import os
import requests
import zipfile
import io

def download_noto_sans_kannada(output_dir):
    font_url = "https://github.com/google/fonts/raw/main/ofl/notosanskannada/NotoSansKannada%5Bwdth%2Cwght%5D.ttf"
    
    os.makedirs(output_dir, exist_ok=True)
    font_path = os.path.join(output_dir, "NotoSansKannada-Regular.ttf")
    
    if os.path.exists(font_path):
        print(f"Font already exists at {font_path}")
        return True
        
    print(f"Downloading Noto Sans Kannada from {font_url}...")
    try:
        # Note: We are using a specific variable font or a well-known regular TTF path.
        # But actually, finding a direct GitHub link to the raw TTF is tricky if the repo structure changes.
        # A safer alternative is using a known stable raw URL for NotoSansKannada-Regular.ttf
        # We will use the Google Fonts repository.
        stable_url = "https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansKannada/NotoSansKannada-Regular.ttf"
        
        response = requests.get(stable_url)
        response.raise_for_status()
        
        with open(font_path, 'wb') as f:
            f.write(response.content)
            
        print("Download complete!")
        return True
    except Exception as e:
        print(f"Error downloading font: {e}")
        return False

if __name__ == "__main__":
    download_noto_sans_kannada(os.path.join(os.path.dirname(__file__), '..', 'fonts'))
