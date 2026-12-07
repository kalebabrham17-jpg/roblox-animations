# Quality settings (locked)

The current look of `site/index.html`. Reuse these values in any new scene page.

## Renderer
- toneMapping: ACESFilmicToneMapping
- toneMappingExposure: 1.05
- shadowMap: enabled, PCFSoftShadowMap, 2048x2048

## Sky and atmosphere
- background: 0xf2a97a (warm late-afternoon)
- fog: 0xf5b98c, near 40, far 95

## Light
- HemisphereLight: sky 0xffd9b0, ground 0x5f7a35, intensity 0.75
- DirectionalLight (sun): 0xffc488, intensity 2.1, position 16/24/10, casts shadows

## Palette
- grass 0x7cbf5a / road 0x5a5a62 / kerb 0xc9c9c9 / markings 0xf4f4f4
- house trim 0x6d4c41 and 0x5d4037 / windows 0xcfeaf7
- tree trunk 0x6d4c41 / leaves 0x4a9a3e
- suit 0x1b1b1f / shirt 0xf0f0f0 / tie 0x2b2b30 / cap 0x121216
- trousers 0x22222a / accent 0x2f6fd0 / face 0x111114

## Scale and framing
- character: R6, 5 studs, root scale 2.5/5 -> 2.5 m tall
- houses: 9 x 8 x 7 m
- camera: PerspectiveCamera fov 42, near 0.1, far 200

## Motion
- walk rate 5.2 rad/s, leg swing 0.55, arm swing 0.5, hip rise 0.09
- run rate 9 rad/s, leg swing 0.95, arm swing 0.85, hip rise 0.22
- travel direction +X, facing FACE_X = Math.PI / 2
