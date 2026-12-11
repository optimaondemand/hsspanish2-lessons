3D people for "¿Quién fue?" (Mexican dining room, c. 1880s-1900) - TEST BUILD
=============================================================================

Source: Microsoft Rocketbox Avatar Library (MIT License, see ROCKETBOX-LICENSE.txt)
        https://github.com/microsoft/Microsoft-Rocketbox

Citation:
  Gonzalez-Franco, M., Ofek, E., Pan, Y., Antley, A., Steed, A., Spanlang, B., Maselli, A.,
  Banakou, D., Pelechano, N., Orts-Escolano, S., Orvalho, V., Trutoiu, L., Wojcik, M.,
  Sanchez-Vives, M. V., Bailenson, J., Slater, M., & Lanier, J. (2020).
  The Rocketbox Library and the Utility of Freely Available Rigged Avatars.
  Frontiers in Virtual Reality, 1, 561558. https://doi.org/10.3389/frvr.2020.561558

Files (source avatar -> changes)   [v2, 2026-12-08: period clothing pass]
  rb-bisabuelo.glb  Male_Adult_03   black frock coat (texture) + modelled coat skirts at the sides/back,
                                    dark waistcoat with brass buttons, black cravat, modelled white stand collar,
                                    painted grey moustache; hair cards removed
  rb-abuela.glb     Female_Adult_02 silver hair; plum-black buttoned bodice with white cuffs and a modelled
                                    high collar (white edge); modelled ankle-length black skirt
  rb-tio.glb        Male_Adult_05   plain dark-brown collared waistcoat, closed, buttoned (fur collar, pockets,
                                    zip removed), white shirt, black cravat, modelled white stand collar
  rb-tia.glb        Female_Adult_05 (was Female_Adult_11) dark hair, brown eyes, warmer skin; deep-green buttoned
                                    jacket-bodice, cream cuffs, modelled green high collar (cream edge);
                                    modelled ankle-length green skirt; no belt
  rb-nieto.glb      Male_Child_01   unchanged from v1: brown jacket, dark grey trousers, dark shoes
  rb-nieta.glb      Female_Child_01 brown hair (navy ribbon); slate-blue buttoned dress bodice, white buttons,
                                    white cuffs, modelled white collar; modelled ankle-length slate-blue skirt

The skirts, coat skirts and collars are extra skinned meshes in the same file (materials skirt / coat /
collar). Skirts and coat skirts are built for the SEATED pose and ride with the hips; body faces hidden
under a skirt were removed, so these characters are meant to be shown seated only. For the three women
and the bisabuelo the legs are held in one fixed seated position in both clips (knees together and feet
flat for the women, instead of the original crossed legs); the upper body animates as before.

Animations (each file has two looping clips, from the Rocketbox animation set):
  sit_idle  m_/f_sit_table_idle_neutral_01  (seated at a table, idle)
  sit_talk  m_/f_sit_table_gestic_thoughtful (seated at a table, thoughtful gesture)
  Male clips on bisabuelo, tio, nieto; female clips on abuela, tia, nieta. Child hips scaled to child size.

Format: glTF binary, Y-up, metres; character faces +Z. Textures 1024 JPEG (colour + normal); hair cards
1024 PNG with alpha (alphaMode MASK, cutoff 0.35). Animation sampled every 2nd frame at 30 fps.
In the seated clips the hips sit about 0.58 m (adult) / 0.46-0.50 m (child) above the floor; a 0.76 m table
puts the forearms on the table top.

selva-itzel.glb (2026-12-11, for selva.js only): rb-nieta.glb + a third clip "run" = Rocketbox f_run_slow_01 (MIT,
all_animations_max_motextr_xy) retargeted in Blender 5.2 by copying each bone's parent-relative rotation (Biped to
Biped) and scaling the pelvis height to her size. The seated skirt is hidden while she runs; selva.js adds a corte.
