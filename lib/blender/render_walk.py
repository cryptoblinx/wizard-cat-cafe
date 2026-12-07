"""Render a contact sheet of a rigged cat's walk cycle, front and side, to spot clipping.

Usage: blender -b --python render_walk.py -- cat_anim.glb out_dir
"""
import math
import os
import sys

import bpy
from mathutils import Vector

FRAMES = 6
VIEWS = {"front": (0.0, -3.2, 0.55), "side": (3.2, 0.0, 0.55), "back": (0.0, 3.2, 0.55)}


def main():
    source, out_dir = sys.argv[sys.argv.index("--") + 1:][:2]
    os.makedirs(out_dir, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=source)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_WORKBENCH"
    scene.display.shading.light = "FLAT"
    scene.display.shading.color_type = "TEXTURE"
    scene.render.resolution_x = 520
    scene.render.resolution_y = 620
    scene.render.film_transparent = False

    world = bpy.data.worlds.new("w")
    world.color = (0.55, 0.6, 0.7)
    scene.world = world
    scene.frame_set(0)
    depsgraph = bpy.context.evaluated_depsgraph_get()
    corners = []
    for obj in scene.objects:
        if obj.type != "MESH":
            continue
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.to_mesh()
        corners += [evaluated.matrix_world @ v.co for v in mesh.vertices]
        evaluated.to_mesh_clear()
    height = max(c.z for c in corners) - min(c.z for c in corners)
    centre_z = (max(c.z for c in corners) + min(c.z for c in corners)) / 2

    camera_data = bpy.data.cameras.new("cam")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = height * 1.25
    camera = bpy.data.objects.new("cam", camera_data)
    scene.collection.objects.link(camera)
    scene.camera = camera

    actions = bpy.data.actions
    start, end = (actions[0].frame_range if actions else (1, 1))
    name = os.path.splitext(os.path.basename(source))[0]
    for view, (x, y, _) in VIEWS.items():
        camera.location = (x * height, y * height, centre_z)
        direction = Vector((0, 0, centre_z)) - camera.location
        camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
        for index in range(FRAMES):
            scene.frame_set(int(round(start + (end - start) * index / FRAMES)))
            scene.render.filepath = os.path.join(out_dir, f"{name}_{view}_{index}.png")
            bpy.ops.render.render(write_still=True)
    print("RENDERED", name, "frames", start, end, "height", round(height, 3))


main()
