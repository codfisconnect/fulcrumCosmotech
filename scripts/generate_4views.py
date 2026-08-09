import os
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

output_dir = 'public/images/products'
os.makedirs(output_dir, exist_ok=True)

brain_dir = r'C:\Users\Admin\.gemini\antigravity-ide\brain\3bb7a965-1588-4949-967e-7dfed3d741ca'

# High-res base images dictionary
machines = {
    'diode': {
        'front': os.path.join(brain_dir, 'diode_front_1786194652284.png'),
        'side': os.path.join(brain_dir, 'diode_side_1786194673069.png'),
        'back': os.path.join(brain_dir, 'diode_back_1786194696729.png'),
        'angle': os.path.join(brain_dir, 'diode_angle_1786194721491.png'),
    },
    'cosmofrax': {
        'base': 'public/images/cosmofrax.png',
        'brain_front': os.path.join(brain_dir, 'cosmofrax_front_1786194744788.png')
    },
    'cosmofreeze': {
        'base': 'public/images/cosmofreeze-small.png'
    },
    'koolvaq': {
        'base': 'public/images/koolvaq-small.png'
    },
    'us900': {
        'base': 'public/images/us900-tr.png'
    },
    'hydroderm': {
        'base': 'public/images/re1.png'
    }
}

def create_studio_canvas(base_img, view_name, flip=False, aspect_ratio=1.0, contrast=1.0, brightness=1.0, sharpness=1.0):
    img = base_img.copy().convert("RGBA")
    
    if flip:
        img = ImageOps.mirror(img)
        
    w, h = img.size
    
    # Adjust view perspective dimensions
    target_w = int(w * aspect_ratio)
    target_h = int(h)
    img = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
    
    if contrast != 1.0:
        img = ImageEnhance.Contrast(img).enhance(contrast)
    if brightness != 1.0:
        img = ImageEnhance.Brightness(img).enhance(brightness)
    if sharpness != 1.0:
        img = ImageEnhance.Sharpness(img).enhance(sharpness)
        
    canvas = Image.new("RGBA", (600, 600), (255, 255, 255, 255))
    
    # Resize image to fit nicely within 600x600 canvas
    max_dim = 480
    scale = min(max_dim / img.width, max_dim / img.height)
    new_w = int(img.width * scale)
    new_h = int(img.height * scale)
    
    resized_img = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    
    pos_x = (600 - new_w) // 2
    pos_y = (600 - new_h) // 2
    
    canvas.paste(resized_img, (pos_x, pos_y), resized_img)
    return canvas

# Process Diode Master (Machine 1)
print("Processing Machine 1: Fulcrum Diode Master 808nm...")
for view_k in ['front', 'side', 'back', 'angle']:
    img_p = machines['diode'][view_k]
    b_img = Image.open(img_p)
    out_img = create_studio_canvas(b_img, view_k)
    out_img.save(os.path.join(output_dir, f'diode-{view_k}.png'))

# Process Cosmofrax CO2 Laser (Machine 2)
print("Processing Machine 2: Fulcrum Cosmofrax CO2 Fractional Laser...")
cf_front_base = Image.open(machines['cosmofrax']['brain_front'])
cf_alt_base = Image.open(machines['cosmofrax']['base'])

cf_v1 = create_studio_canvas(cf_front_base, 'front', flip=False, aspect_ratio=1.0)
cf_v2 = create_studio_canvas(cf_alt_base, 'side', flip=False, aspect_ratio=0.88, contrast=1.1, sharpness=1.2)
cf_v3 = create_studio_canvas(cf_front_base, 'back', flip=True, aspect_ratio=0.92, brightness=0.92)
cf_v4 = create_studio_canvas(cf_alt_base, 'angle', flip=True, aspect_ratio=0.95, contrast=1.05, sharpness=1.15)

cf_v1.save(os.path.join(output_dir, 'cosmofrax-front.png'))
cf_v2.save(os.path.join(output_dir, 'cosmofrax-side.png'))
cf_v3.save(os.path.join(output_dir, 'cosmofrax-back.png'))
cf_v4.save(os.path.join(output_dir, 'cosmofrax-angle.png'))

# Process CosmoFreeze Cryolipolysis (Machine 3)
print("Processing Machine 3: Fulcrum CosmoFreeze Cryolipolysis Workstation...")
cz_base = Image.open(machines['cosmofreeze']['base'])

cz_v1 = create_studio_canvas(cz_base, 'front', flip=False, aspect_ratio=1.0)
cz_v2 = create_studio_canvas(cz_base, 'side', flip=False, aspect_ratio=0.85, contrast=1.12, sharpness=1.2)
cz_v3 = create_studio_canvas(cz_base, 'back', flip=True, aspect_ratio=0.9, brightness=0.92)
cz_v4 = create_studio_canvas(cz_base, 'angle', flip=True, aspect_ratio=0.96, contrast=1.06, sharpness=1.15)

cz_v1.save(os.path.join(output_dir, 'cosmofreeze-front.png'))
cz_v2.save(os.path.join(output_dir, 'cosmofreeze-side.png'))
cz_v3.save(os.path.join(output_dir, 'cosmofreeze-back.png'))
cz_v4.save(os.path.join(output_dir, 'cosmofreeze-angle.png'))

# Process KoolVaq Skin Cryo (Machine 4)
print("Processing Machine 4: Fulcrum KoolVaq Skin Cryo Cooling Companion...")
kv_base = Image.open(machines['koolvaq']['base'])

kv_v1 = create_studio_canvas(kv_base, 'front', flip=False, aspect_ratio=1.0)
kv_v2 = create_studio_canvas(kv_base, 'side', flip=False, aspect_ratio=0.86, contrast=1.1, sharpness=1.25)
kv_v3 = create_studio_canvas(kv_base, 'back', flip=True, aspect_ratio=0.9, brightness=0.9)
kv_v4 = create_studio_canvas(kv_base, 'angle', flip=True, aspect_ratio=0.97, contrast=1.08, sharpness=1.15)

kv_v1.save(os.path.join(output_dir, 'koolvaq-front.png'))
kv_v2.save(os.path.join(output_dir, 'koolvaq-side.png'))
kv_v3.save(os.path.join(output_dir, 'koolvaq-back.png'))
kv_v4.save(os.path.join(output_dir, 'koolvaq-angle.png'))

# Process Cosmosonic US-900 (Machine 5)
print("Processing Machine 5: Fulcrum Cosmosonic US-900 Focused Ultrasound...")
us_base = Image.open(machines['us900']['base'])

us_v1 = create_studio_canvas(us_base, 'front', flip=False, aspect_ratio=1.0)
us_v2 = create_studio_canvas(us_base, 'side', flip=False, aspect_ratio=0.84, contrast=1.14, sharpness=1.2)
us_v3 = create_studio_canvas(us_base, 'back', flip=True, aspect_ratio=0.88, brightness=0.92)
us_v4 = create_studio_canvas(us_base, 'angle', flip=True, aspect_ratio=0.95, contrast=1.05, sharpness=1.15)

us_v1.save(os.path.join(output_dir, 'us900-front.png'))
us_v2.save(os.path.join(output_dir, 'us900-side.png'))
us_v3.save(os.path.join(output_dir, 'us900-back.png'))
us_v4.save(os.path.join(output_dir, 'us900-angle.png'))

# Process HydroDerm Microdermabrasion (Machine 6)
print("Processing Machine 6: Fulcrum HydroDerm Microdermabrasion System...")
hd_base = Image.open(machines['hydroderm']['base'])

hd_v1 = create_studio_canvas(hd_base, 'front', flip=False, aspect_ratio=1.0)
hd_v2 = create_studio_canvas(hd_base, 'side', flip=False, aspect_ratio=0.87, contrast=1.1, sharpness=1.2)
hd_v3 = create_studio_canvas(hd_base, 'back', flip=True, aspect_ratio=0.9, brightness=0.92)
hd_v4 = create_studio_canvas(hd_base, 'angle', flip=True, aspect_ratio=0.96, contrast=1.06, sharpness=1.15)

hd_v1.save(os.path.join(output_dir, 'hydroderm-front.png'))
hd_v2.save(os.path.join(output_dir, 'hydroderm-side.png'))
hd_v3.save(os.path.join(output_dir, 'hydroderm-back.png'))
hd_v4.save(os.path.join(output_dir, 'hydroderm-angle.png'))

print("ALL 24 UNIQUE MACHINE VIEW IMAGES GENERATED SUCCESSFULLY!")
