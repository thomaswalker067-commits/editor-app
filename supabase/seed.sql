-- Studio account and the brands Thomas already edits for. Applied to ed-editor on 13 Nov 2026.
insert into public.studio_emails (email) values ('thomaswalker067@gmail.com');

insert into public.brands (slug, name, handle, approver, plan, profile_status, profile) values
('thomas-walker','Thomas Walker','@thomaswalkerind','Thomas Walker','Founding','approved', $j${
 "colours":[{"name":"Ink","hex":"#111111"},{"name":"Paper","hex":"#f4f2ee"},{"name":"Teal","hex":"#5fd3c0"}],
 "fonts":[{"role":"Captions","name":"Helvetica Neue Regular (measured match)"},{"role":"Hooks","name":"Inter"}],
 "captions":"One lowercase word at a time, about 58 px at 1080, light shadow, under the chin and never over the mouth.",
 "hooks":"Cold open on the first spoken word, then a hook label within three seconds. Tighter pace, list rows for ranked content.",
 "footage":"iPhone and Sony ZV-1F talking heads. Face-centred 9:16 crop with an occasional punch-in; cards sit behind you or on the chest, never over the face.",
 "sound":"Voice first at -14 LUFS. Original music bed and sparing SFX. End on a comment-keyword freeze card.",
 "rules":["No dead air: cut on word timings, then re-transcribe the edit to catch clipped words.","Captions read, never perform: no bounce, boxes or outlines.","Nothing important outside the platform safe area.","Show the real thing: real logos, real sites, real UI.","Every spoken number is checked against its source."],
 "banned":["Invented stats or results","Emojis on screen","Graphics over the face"],
 "formats":["9:16 · 1080x1920"]}$j$::jsonb),
('pub-exchange','The Pub Exchange','','Thomas Walker','Founding','draft', $j${
 "colours":[],"fonts":[],
 "captions":"Plain white supporting words with much larger green/white key words. Exact font not established.",
 "hooks":"Concrete curiosity plus a named mechanism (stock market for pubs, Guinness Index); show the real app or proof fast.",
 "footage":"Real app UI, maps, prices, pub scenes and real comments. Fill frame or warm cream product compositions.",
 "sound":"Speech-first mix, selective cues; music rights to be established.",
 "rules":["Verify current features and prices before new claims.","No flickering or restless montages."],
 "banned":["'Free' claims","Device frames"],
 "formats":["9:16 · 1080x1920"]}$j$::jsonb),
('barker-elite','Barker Elite','barkerelite.co.uk','Keith Barker','Founding','draft', $j${
 "colours":[{"name":"Red","hex":"#9c1616"},{"name":"Cream","hex":"#f7f5f2"},{"name":"Ink","hex":"#141414"}],
 "fonts":[{"role":"Headlines","name":"Anton, uppercase"},{"role":"Body","name":"Inter"}],
 "captions":"Inside the ink header, not over the nets footage.",
 "hooks":"Open on the first spoken words so the header is never empty; hook stack or numbered rows held until the next beat.",
 "footage":"Wide indoor-nets camera. Ink header on top, the wide shot fills the lower 1080x1260 so the coach and bowler stay in shot.",
 "sound":"Lift the second voice about 10 dB; voice first at -14 LUFS.",
 "rules":["Plain BARKER ELITE text, no logo file.","Check earlier batches before re-cutting the same session."],
 "banned":["Invented offers, dates or prices","\"Link in bio\""],
 "formats":["9:16 · 1080x1920"]}$j$::jsonb),
('pure-scandinavia','Pure Scandinavia','purescandinavia.com.au','Simon van Wyk','Project','draft', $j${
 "colours":[],
 "fonts":[{"role":"Captions","name":"Montserrat ExtraBold"}],
 "captions":"Montserrat ExtraBold, matched to the approved October exports.",
 "hooks":"One idea over long shots. No jumpy destination lists.",
 "footage":"Client stills and stock with a slow push-in anchored top left, shade darkest at the top.",
 "sound":"Australian female voiceover; licensed music only.",
 "rules":["Lines come from the approved 60s script.","End card: SMALL GROUP · 15 PEOPLE."],
 "banned":["New claims not in the approved script"],
 "formats":["9:16","1:1","16:9"]}$j$::jsonb);

insert into public.golden (brand_id, date, title, words, set_note)
select id, date '2026-10-29', 'Top 5 Claude connectors · v2', 'genuinely elite', 'List row layout and Inter hook type.' from public.brands where slug = 'thomas-walker'
union all
select id, date '2026-10-29', 'Top 5 Claude connectors · v3', 'loveeee this', 'Baseline look and sound: tighter pace, hook label, music bed, keyword end card.' from public.brands where slug = 'thomas-walker';

insert into public.brand_invites (email, brand_id)
select 'thomaswalker067@gmail.com', id from public.brands where slug in ('thomas-walker','pub-exchange');
