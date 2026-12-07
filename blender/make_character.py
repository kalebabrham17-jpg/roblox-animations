# Run with:  blender --background --python make_character.py -- <output.glb>
# Builds an R6-style blocky character (one object per body part, named for
# Three.js) and exports it as a .glb file.
import bpy, os, sys

bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, rgb):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*rgb, 1)
    return m

skin  = mat("Skin",  (0.96, 0.80, 0.18))
shirt = mat("Shirt", (0.12, 0.53, 0.90))
pants = mat("Pants", (0.18, 0.49, 0.20))

def part(name, size, mesh_offset, joint, material, parent=None):
    """Box whose origin sits at the joint, so rotating it swings the limb."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    for v in o.data.vertices:
        v.co.x += mesh_offset[0]; v.co.y += mesh_offset[1]; v.co.z += mesh_offset[2]
    o.location = joint
    o.data.materials.append(material)
    if parent:
        o.parent = parent
    return o

# Blender is Z-up; the glTF exporter converts to Three.js Y-up.
torso = part("Torso", (2, 1, 2), (0, 0, 0),    (0, 0, 3),     shirt)
head = part("Head", (1.2, 1.2, 1.2), (0, 0, 0.6), (0, 0, 1), skin, torso)
black = mat("Eyes", (0, 0, 0))
for i, x in enumerate((-0.25, 0.25)):
    part("Eye%d" % i, (0.15, 0.05, 0.2), (0, 0, 0), (x, -0.61, 0.7), black, head)
part("ArmL", (1, 1, 2),          (0, 0, -0.9), (-1.5, 0, 0.9), skin,  torso)
part("ArmR", (1, 1, 2),          (0, 0, -0.9), (1.5, 0, 0.9),  skin,  torso)
part("LegL", (1, 1, 2),          (0, 0, -1),   (-0.5, 0, -1),  pants, torso)
part("LegR", (1, 1, 2),          (0, 0, -1),   (0.5, 0, -1),   pants, torso)

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
out = os.path.abspath(argv[0]) if argv else os.path.join(os.path.dirname(os.path.abspath(__file__)), "character.glb")
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB")
print("Exported", out)
