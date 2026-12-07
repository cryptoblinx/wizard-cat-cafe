import bpy, sys, math
src, dst, target = sys.argv[-3], sys.argv[-2], int(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
meshes=[o for o in bpy.data.objects if o.type=='MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in meshes: o.select_set(True)
bpy.context.view_layer.objects.active=meshes[0]
if len(meshes)>1: bpy.ops.object.join()
high=bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bpy.ops.object.duplicate(); low=bpy.context.view_layer.objects.active; low.name='cat'
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=0.0002); bpy.ops.object.mode_set(mode='OBJECT')
m=low.modifiers.new('d','DECIMATE'); m.ratio=target/len(low.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.003); bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.shade_smooth()
img=bpy.data.images.new('cat_tex',2048,2048)
mat=bpy.data.materials.new('cat_mat'); mat.use_nodes=True; nt=mat.node_tree
tex=nt.nodes.new('ShaderNodeTexImage'); tex.image=img; nt.nodes.active=tex
low.data.materials.clear(); low.data.materials.append(mat)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=4
sc.render.bake.use_pass_direct=False; sc.render.bake.use_pass_indirect=False; sc.render.bake.use_pass_color=True
sc.render.bake.use_selected_to_active=True; sc.render.bake.cage_extrusion=0.01; sc.render.bake.max_ray_distance=0.03; sc.render.bake.margin=8
bpy.ops.object.select_all(action='DESELECT'); high.select_set(True); low.select_set(True); bpy.context.view_layer.objects.active=low
bpy.ops.object.bake(type='DIFFUSE')
bsdf=nt.nodes['Principled BSDF']; nt.links.new(tex.outputs['Color'],bsdf.inputs['Base Color']); bsdf.inputs['Roughness'].default_value=0.85
img.scale(1024,1024)
bpy.data.objects.remove(high)
print('TRIS', len(low.data.polygons))
bpy.ops.export_scene.gltf(filepath=dst, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88)
