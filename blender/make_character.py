# Run with:  blender --background --python make_character.py -- <output.glb>
# Builds an R6-proportioned Roblox-style character with real-world scale.
# One object per body part, each pivoted at its joint, named for Three.js.
import bpy, os, sys

bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb, rough=0.85, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

SKIN  = mat("Skin",   (0.96, 0.79, 0.35))
SHIRT = mat("Shirt",  (0.13, 0.42, 0.80))
PANTS = mat("Pants",  (0.22, 0.36, 0.62))
SHOE  = mat("Shoe",   (0.15, 0.15, 0.18), 0.6)
HAIR  = mat("Hair",   (0.20, 0.13, 0.09), 0.9)
CAP   = mat("Cap",    (0.10, 0.28, 0.62))
EYE   = mat("Eye",    (0.05, 0.05, 0.06), 0.4)
WHITE = mat("EyeWhite",(0.97,0.97,0.97), 0.4)
MOUTH = mat("Mouth",  (0.35, 0.14, 0.13), 0.7)
ZIP   = mat("Zip",    (0.85, 0.83, 0.35), 0.5)

def box(name, size, offset, joint, material, parent=None):
    """Box whose origin sits at the joint, so rotating it swings the limb."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices:
        v.co.x += offset[0]; v.co.y += offset[1]; v.co.z += offset[2]
    o.location = joint
    o.data.materials.append(material)
    if parent:
        o.parent = parent
    return o

def sphere(name, radius, joint, material, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radius, segments=24, ring_count=12,
                                         location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.location = joint
    o.data.materials.append(material)
    if parent:
        o.parent = parent
    return o

# Roblox R6 units, 1 stud ~ 0.28 m. The character ends about 1.5 m tall.
# Blender is Z-up; the glTF exporter converts to Three.js Y-up.

torso = box("Torso", (1.0, 0.55, 1.05), (0, 0, 0), (0, 0, 1.72), SHIRT)
box("TorsoTrim", (1.02, 0.57, 0.12), (0, 0, -0.47), (0, 0, 1.72), PANTS, torso)
for zz in (0.30, 0.14, -0.02):
    box("Zip%d" % int(zz*100), (0.05, 0.02, 0.10), (0, -0.285, zz - 0.06), (0, 0, 1.72), ZIP, torso)

head = box("Head", (0.62, 0.62, 0.62), (0, 0, 0.31), (0, 0, 0.85), SKIN, torso)
box("HairTop", (0.66, 0.66, 0.14), (0, 0, 0.52), (0, 0, 0.85), HAIR, head)
box("HairBack", (0.66, 0.14, 0.34), (0, 0.26, 0.26), (0, 0, 0.85), HAIR, head)
box("HairL", (0.10, 0.62, 0.26), (-0.28, 0, 0.20), (0, 0, 0.85), HAIR, head)
box("HairR", (0.10, 0.62, 0.26), ( 0.28, 0, 0.20), (0, 0, 0.85), HAIR, head)
box("CapTop", (0.68, 0.68, 0.16), (0, 0, 0.60), (0, 0, 0.85), CAP, head)
box("CapBrim", (0.66, 0.30, 0.06), (0, -0.42, 0.53), (0, 0, 0.85), CAP, head)
for i, ex in enumerate((-0.14, 0.14)):
    box("EyeWhite%d" % i, (0.15, 0.03, 0.16), (ex, -0.315, 0.33), (0, 0, 0.85), WHITE, head)
    box("Eye%d" % i, (0.08, 0.03, 0.10), (ex, -0.325, 0.31), (0, 0, 0.85), EYE, head)
box("Mouth", (0.26, 0.03, 0.06), (0, -0.315, 0.15), (0, 0, 0.85), MOUTH, head)

for side, sx in (("L", -0.76), ("R", 0.76)):
    arm = box("Arm%s" % side, (0.44, 0.44, 0.95), (0, 0, -0.475), (sx, 0, 1.50), SKIN, torso)
    box("Sleeve%s" % side, (0.47, 0.47, 0.30), (0, 0, -0.16), (sx, 0, 1.50), SHIRT, arm)
    box("Hand%s" % side, (0.40, 0.40, 0.24), (0, 0, -0.86), (sx, 0, 1.50), SKIN, arm)
    sphere("Shoulder%s" % side, 0.24, (sx, 0, 1.50), SHIRT, arm)

for side, sx in (("L", -0.25), ("R", 0.25)):
    leg = box("Leg%s" % side, (0.46, 0.46, 0.95), (0, 0, -0.475), (sx, 0, 0.90), PANTS, torso)
    box("Shoe%s" % side, (0.50, 0.62, 0.22), (0, -0.08, -0.90), (sx, 0, 0.90), SHOE, leg)

for o in bpy.data.objects:
    if o.type == 'MESH':
        m = o.modifiers.new("Bevel", 'BEVEL')
        m.width = 0.02
        m.segments = 2
        for p in o.data.polygons:
            p.use_smooth = False

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = os.path.abspath(argv[0]) if argv else os.path.join(os.path.dirname(os.path.abspath(__file__)), "character.glb")
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", export_apply=True)
print("Exported", out)
print("objects:", len([o for o in bpy.data.objects if o.type == "MESH"]))
