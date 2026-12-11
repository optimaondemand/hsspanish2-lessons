3D people for Módulo 6 "Huasos maulinos" (Chilean countryside, after J. M. Rugendas, 1830s) - TEST BUILD 2026-12-09
=========================================================================================================

Source: Microsoft Rocketbox Avatar Library (MIT License, see ROCKETBOX-LICENSE.txt)
        https://github.com/microsoft/Microsoft-Rocketbox
Citation: Gonzalez-Franco, M., et al. (2020). The Rocketbox Library and the Utility of Freely Available Rigged
          Avatars. Frontiers in Virtual Reality, 1, 561558. https://doi.org/10.3389/frvr.2020.561558

All six are STANDING characters (full legs). Faces are Rocketbox's own, unchanged.

Files (source avatar -> changes)
  m06-joaquin.glb  Male_Adult_02   cream shirt, dark-brown trousers, dark-brown boots (painted to mid-calf);
                                   modelled short dark-blue manta with red/ochre stripes (mesh "poncho");
                                   modelled chupalla, straw with dark band (mesh "hat")
  m06-pedro.glb    Male_Adult_06   navy jacket (red henley repainted, cream cuffs), red faja (sash) painted at the
                                   waist, dark trousers, dark boots; chupalla (mesh "hat")
  m06-manuel.glb   Male_Adult_07   brown shirt, dark trousers, boots; modelled brown manta with dark/ochre/red
                                   stripes ("poncho"); dark-grey knit cap ("hat")
  m06-ramon.glb    Male_Adult_05   older man, grey hair and grey beard/moustache (Rocketbox original); cream
                                   shirt, dark trousers, boots; modelled cream poncho with blue and red stripes,
                                   long ("poncho"); white knit cap ("hat")
  m06-rosa.glb     Female_Adult_11 white blouse; modelled ankle-length dark-green skirt ("skirt"); modelled red
                                   shawl over the shoulders ("shawl"); dark hair darkened, modelled braid down the
                                   back ("braid", rigid to head/neck/spine2)
  m06-carmen.glb   Female_Adult_07 ochre blouse; modelled ankle-length brown skirt ("skirt"); blue-grey shawl
                                   ("shawl"); straw chupalla ("hat")
Modern details were painted out (jeans, logos, shirt plackets flattened; sneakers/shoes recoloured dark brown).
Body faces hidden under the skirts / ponchos were removed to stop poke-through.

Garments: extra skinned meshes in the same file. Ponchos/shawls: weights copied from the nearest body
vertices (70%) + Spine2 (30%), so they lift with the arms in "talk". Skirts: Pelvis blended with the thighs
(more thigh toward the hem). Hats: rigid to "Bip01 Head". Garment textures are 512 px procedural stripes/weave.

Animations (two looping clips per file, Rocketbox animation set, retargeted + baked, every 2nd frame @30 fps):
  idle   m_idle_neutral_01 (men, 11.7 s) / f_idle_neutral_01 (women, 15.6 s)
  talk   m_gestic_talk_neutral_01 (men, 35.6 s) / f_gestic_talk_neutral_01 (women, 27.4 s)

Format: glTF binary, Y-up, metres, character faces +Z, feet at y=0 (checked over the idle clip).
Skeleton: Rocketbox "Bip01" (3ds Max Biped) names. Attach props to:
  head  "Bip01 Head"   neck "Bip01 Neck"   spine "Bip01 Spine", "Bip01 Spine1", "Bip01 Spine2"   hips "Bip01 Pelvis"
  hands "Bip01 L Hand" / "Bip01 R Hand"
  (the armature node "Bip01" has scale 0.01; bones are in centimetres inside it)
Heights (top of hair / top of hat): men about 1.82 m hair, Joaquín/Pedro 1.84-1.85 m with chupalla,
  Manuel/Ramón 1.91-1.92 m with knit cap; Rosa 1.74 m; Carmen 1.72 m hair, 1.75 m with hat.
  Head bone at about 1.58 m (men) / 1.52 m (women).
Check image: m06-preview.png (all six, idle).
