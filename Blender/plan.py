import bpy
import os

# ----------------------------------------------------------------------
# CONFIGURATION - ADAPTEZ CES VALEURS
# ----------------------------------------------------------------------
PROJECT_NAME = "Hospital_Ashifaa"
IMAGE_FOLDER = "/home/mg4/Documents/VS code Master 2 GDIL 1er smtre/loc-Hops/plans/"  # Remplacez par le dossier réel
SCALE = 0.01  # Si 1 unité = 1 cm sur vos plans, ajuster selon l'échelle
FLOOR_HEIGHT = 3.0  # Hauteur standard d'un étage en mètres

# Dictionnaire des images et leurs positions
PLANS = {
    "Ground": {"file": "HLTH-Hsptl_AA01-Ground-Floor-Plan.png", "z": 0.0},
    "First": {"file": "HLTH-Hsptl_AA02-First-Floor-Plan.png", "z": FLOOR_HEIGHT},
    "Second": {"file": "HLTH-Hsptl_AA03-Second-Floor-Plan.png", "z": FLOOR_HEIGHT * 2},
    "Third": {"file": "HLTH-Hsptl_AA04-Third-Floor-Plan.png", "z": FLOOR_HEIGHT * 3},
    "Fourth": {"file": "HLTH-Hsptl_AA05-Fourth-Floor-Plan.png", "z": FLOOR_HEIGHT * 4},
    "Fifth": {"file": "HLTH-Hsptl_AA06-Fifth-Floor-Plan.png", "z": FLOOR_HEIGHT * 5},
    "Sixth": {"file": "HLTH-Hsptl_AA07-Sixth-Floor-Plan.png", "z": FLOOR_HEIGHT * 6},
}

ELEVATIONS = {
    "Front": {"file": "HLTH-Hsptl_AA11-Front-Elevation.png", "axis": 'X', "pos": 50},
    "Rear": {"file": "HLTH-Hsptl_AA10-Rear-Elevation.png", "axis": 'X', "pos": -50},
}

SECTIONS = {
    "Section_A": {"file": "HLTH-Hsptl_AA08-Section-A-A.png", "plane": 'Y'},
    "Section_B": {"file": "HLTH-Hsptl_AA09-Section-B-B.png", "plane": 'X'},
}

# ----------------------------------------------------------------------
# FONCTIONS UTILITAIRES
# ----------------------------------------------------------------------
def clear_scene():
    """Nettoie la scène complètement"""
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)

def setup_scene():
    """Configure les unités et la grille"""
    bpy.context.scene.unit_settings.system = 'METRIC'
    bpy.context.scene.unit_settings.scale_length = 1
    bpy.context.space_data.overlay.grid_scale = 1
    bpy.context.space_data.clip_start = 0.1
    bpy.context.space_data.clip_end = 1000

def create_collection(name):
    """Crée une collection si elle n'existe pas"""
    if name not in bpy.data.collections:
        collection = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(collection)
    return bpy.data.collections[name]

def import_image_as_plane(img_path, name, location, scale=1.0, opacity=0.7):
    """Importe une image comme plan de référence"""
    if not os.path.exists(img_path):
        print(f"Image non trouvée: {img_path}")
        return None
    
    # Crée la géométrie
    bpy.ops.mesh.primitive_plane_add(size=1, location=location)
    plane = bpy.context.active_object
    plane.name = name
    
    # Scale pour correspondre à l'image
    plane.scale.x = scale
    plane.scale.y = scale
    
    # Crée le matériau
    mat = bpy.data.materials.new(name=f"MAT_{name}")
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    
    # Nettoie les nodes
    for node in nodes:
        nodes.remove(node)
    
    # Crée les nodes
    output = nodes.new('ShaderNodeOutputMaterial')
    output.location = (300, 0)
    
    principled = nodes.new('ShaderNodeBsdfPrincipled')
    principled.location = (0, 0)
    principled.inputs['Alpha'].default_value = opacity
    
    tex_image = nodes.new('ShaderNodeTexImage')
    tex_image.location = (-300, 0)
    tex_image.image = bpy.data.images.load(img_path)
    
    # Links
    links.new(tex_image.outputs['Color'], principled.inputs['Base Color'])
    links.new(principled.outputs['BSDF'], output.inputs['Surface'])
    
    plane.data.materials.append(mat)
    
    # Propriétés de l'objet
    plane.display_type = 'WIRE'
    plane.hide_render = True
    
    return plane

def create_wall_from_curve(points, height=3.0, thickness=0.2, name="Wall"):
    """Crée un mur à partir d'une liste de points en Z=0"""
    # Crée la courbe
    curve = bpy.data.curves.new(name=f"{name}_curve", type='CURVE')
    curve.dimensions = '2D'
    
    polyline = curve.splines.new('POLY')
    polyline.points.add(len(points) - 1)
    
    for i, (x, y) in enumerate(points):
        polyline.points[i].co = (x, y, 0, 1)
    
    # Ferme la courbe si nécessaire
    polyline.use_cyclic_u = True
    
    # Crée l'objet
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    
    # Ajoute le modifier solidify
    solidify = obj.modifiers.new(name="Solidify", type='SOLIDIFY')
    solidify.thickness = thickness
    
    # Extrude en Z
    extrude = obj.modifiers.new(name="Extrude", type='SOLIDIFY')
    extrude.thickness = height
    extrude.offset = 1
    
    return obj

# ----------------------------------------------------------------------
# SCRIPT PRINCIPAL
# ----------------------------------------------------------------------
def setup_architectural_project():
    """Configure le projet d'architecture complet"""
    
    clear_scene()
    setup_scene()
    
    # Crée les collections principales
    collections = {
        "00_References": create_collection("00_References"),
        "01_Structure": create_collection("01_Structure"),
        "02_Walls": create_collection("02_Walls"),
        "03_Openings": create_collection("03_Openings"),
        "04_Floors": create_collection("04_Floors"),
    }
    
    # Importe les plans de chaque étage
    for floor_name, data in PLANS.items():
        img_path = os.path.join(IMAGE_FOLDER, data['file'])
        location = (0, 0, data['z'])
        
        plane = import_image_as_plane(
            img_path, 
            f"REF_Plan_{floor_name}",
            location,
            scale=SCALE,
            opacity=0.5
        )
        
        if plane:
            # Parente à la collection References
            bpy.context.scene.collection.objects.unlink(plane)
            collections["00_References"].objects.link(plane)
            
            # Verrouille pour éviter les déplacements accidentels
            plane.lock_location = [True, True, True]
            plane.lock_rotation = [True, True, True]
            plane.lock_scale = [True, True, True]
    
    # Importe les élévations
    for elev_name, data in ELEVATIONS.items():
        img_path = os.path.join(IMAGE_FOLDER, data['file'])
        # Position selon l'axe approprié
        if data['axis'] == 'X':
            location = (data['pos'], 0, FLOOR_HEIGHT * 3)  # Centré verticalement
        else:
            location = (0, data['pos'], FLOOR_HEIGHT * 3)
        
        plane = import_image_as_plane(
            img_path,
            f"REF_Elevation_{elev_name}",
            location,
            scale=SCALE * 2,
            opacity=0.4
        )
        
        if plane:
            bpy.context.scene.collection.objects.unlink(plane)
            collections["00_References"].objects.link(plane)
            plane.rotation_euler.z = 1.5708 if data['axis'] == 'Y' else 0  # 90° si nécessaire
    
    # Crée les niveaux (empties pour organisation)
    for i, (floor_name, data) in enumerate(PLANS.items()):
        empty = bpy.data.objects.new(f"LEVEL_{floor_name}", None)
        empty.location = (0, 0, data['z'])
        bpy.context.collection.objects.link(empty)
        
        # Parente les objets de ce niveau à cet empty
        
    print(f"✅ Projet {PROJECT_NAME} configuré !")
    print("📏 Unités: Métriques | Échelle: {}".format(SCALE))
    print("✨ Outils disponibles: create_wall_from_curve(points, height, thickness)")

# ----------------------------------------------------------------------
# EXECUTION
# ----------------------------------------------------------------------
if __name__ == "__main__":
    setup_architectural_project()