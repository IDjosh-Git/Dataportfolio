/* Owner-only UI. Supabase RLS remains the authorization boundary. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const client = window.supabaseClient;
  if (!client || !$('youtubeTab')) return;
  const list = $('ownerVideoList');
  const form = $('ownerVideoForm');
  const channelForm = $('youtubeChannelForm');
  const duplicateButton = $('ownerVideoEditExisting');
  let rows = [];
  let editing = null;
  let duplicateRow = null;
  function status(id, text, error = false) {
    const element = $(id); if (!element) return;
    element.textContent = text; element.dataset.error = String(error);
    element.hidden = !text;
  }
  function validChannel(value) {
    try {
      const u = new URL(value.trim()); const host = u.hostname.toLowerCase();
      if (!['www.youtube.com','youtube.com','m.youtube.com'].includes(host)) return null;
      const path = u.pathname.replace(/\/(videos|featured|shorts|streams|playlists)$/,'').replace(/\/$/,'');
      if (!/^\/@[\w.-]+$/.test(path) && !/^\/(channel\/UC[\w-]+|c\/[\w.-]+|user\/[\w.-]+)$/.test(path)) return null;
      return `https://www.youtube.com${path}`;
    } catch (_) { return null; }
  }
  function validVideo(value) {
    try {
      const u = new URL(value.trim()); const host = u.hostname.toLowerCase();
      let id = null;
      if (['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(host)) {
        if (u.pathname === '/watch') id = u.searchParams.get('v');
        else if (/^\/(shorts|live|embed)\//.test(u.pathname)) id = u.pathname.split('/')[2];
      } else if (['youtu.be','www.youtu.be'].includes(host)) id = u.pathname.slice(1).split('/')[0];
      return /^[\w-]{11}$/.test(id || '') ? id : null;
    } catch (_) { return null; }
  }
  function findDuplicate(youtubeId) {
    return rows.find(row => row.youtube_id === youtubeId && row.id !== editing) || null;
  }
  function hideDuplicate() {
    duplicateRow = null;
    duplicateButton.hidden = true;
  }
  function showDuplicate(row) {
    duplicateRow = row;
    duplicateButton.hidden = false;
    status('youtubeVideoStatus', `“${row.title}” already uses this YouTube video link. Edit that entry, or paste a different video's link.`, true);
  }
  function previewVideo() {
    const value = $('youtubeVideoUrl').value.trim();
    const id = value ? validVideo(value) : null;
    const preview = $('youtubeVideoIdPreview');
    if (preview) preview.textContent = !value ? 'Paste a different video URL for each new entry.' : id ? `Detected video ID: ${id}` : 'Enter a valid YouTube watch, Shorts, live, or youtu.be link.';
    if (duplicateRow?.youtube_id !== id) {
      hideDuplicate();
      if ($('youtubeVideoStatus').dataset.error === 'true') status('youtubeVideoStatus', '');
    }
    return id;
  }
  async function loadChannel() {
    const {data,error} = await client.from('portfolio_profile').select('youtube_channel_url').eq('id','main').maybeSingle();
    if (error) { status('youtubeChannelStatus', `Could not load channel: ${error.message}. Check the optional database verification instructions.`,true); return; }
    $('youtubeChannelInput').value = data?.youtube_channel_url || '';
    status('youtubeChannelStatus','');
  }
  async function loadVideos() {
    const {data,error} = await client.from('portfolio_videos').select('*').order('sort_order',{ascending:true}).order('created_at',{ascending:false});
    if (error) { status('youtubeVideoStatus',`Could not load videos: ${error.message}. Check your administrator permissions.`,true); return; }
    rows = data || []; list.replaceChildren();
    if (!rows.length) { const p=document.createElement('p');p.textContent='No videos yet. Add a YouTube link to get started.';list.append(p);return; }
    for (const video of rows) {
      const article = document.createElement('article'); article.className='owner-video-card';
      const text = document.createElement('div');
      const heading=document.createElement('strong');heading.textContent=video.title;
      const meta=document.createElement('small');meta.textContent=`${video.category||'Tutorial'} · ${video.is_published?'Published':'Draft'} · Order ${video.sort_order ?? 100}`;
      const id=document.createElement('small');id.textContent=`YouTube ID: ${video.youtube_id}`;
      text.append(heading,meta,id);
      const edit=document.createElement('button');edit.type='button';edit.className='btn btn-secondary';edit.textContent='Edit';
      edit.addEventListener('click',()=>openEditor(video));
      const remove=document.createElement('button');remove.type='button';remove.className='btn btn-secondary owner-video-delete';remove.textContent='Delete';
      remove.addEventListener('click',async()=>{
        if(!confirm(`Delete “${video.title}” permanently?`)) return;
        remove.disabled=true;
        const {data:deleted,error:deleteError}=await client.from('portfolio_videos').delete().eq('id',video.id).select('id');
        if(deleteError) status('youtubeVideoStatus',deleteError.message,true);
        else if(!deleted?.length) status('youtubeVideoStatus','No video was deleted. Refresh the page and check your access.',true);
        else {status('youtubeVideoStatus','Video deleted.');await loadVideos();}
        remove.disabled=false;
      });
      article.append(text,edit,remove);list.append(article);
    }
  }
  function openEditor(row=null) {
    editing=row?.id||null;
    form.reset(); form.hidden=false;
    hideDuplicate();
    $('videoEditorHeading').textContent=row?'Edit video':'Add video';
    $('youtubeVideoUrl').value=row?.youtube_id?`https://www.youtube.com/watch?v=${row.youtube_id}`:'';
    $('youtubeVideoTitle').value=row?.title||'';
    $('youtubeVideoDescription').value=row?.description||'';
    $('youtubeVideoCategory').value=row?.category||'Tutorial';
    $('youtubeVideoOrder').value=row?.sort_order??100;
    $('youtubeVideoPublished').checked=row?.is_published??true;
    $('ownerVideoSubmit').textContent=row?'Save video changes':'Publish video';
    status('youtubeVideoStatus',''); previewVideo();
    form.scrollIntoView({behavior:'smooth',block:'nearest'});
    if (!row) $('youtubeVideoUrl').focus();
  }
  $('ownerAddVideo').addEventListener('click',()=>openEditor());
  $('ownerCancelVideo').addEventListener('click',()=>{form.hidden=true;editing=null;hideDuplicate();status('youtubeVideoStatus','');});
  $('youtubeVideoUrl').addEventListener('input',previewVideo);
  duplicateButton.addEventListener('click',()=>{if(duplicateRow) openEditor(duplicateRow);});
  channelForm.addEventListener('submit',async event=>{
    event.preventDefault();
    const url=validChannel($('youtubeChannelInput').value);
    if(!url){status('youtubeChannelStatus','Enter a YouTube channel URL, such as https://www.youtube.com/@yourhandle (not a video link).',true);return;}
    const button=$('youtubeChannelSave');button.disabled=true;
    status('youtubeChannelStatus','Saving channel link…');
    try {
      const {data,error}=await client.from('portfolio_profile').update({youtube_channel_url:url}).eq('id','main').select('id,youtube_channel_url');
      if(error) throw error;
      if(!data?.length) throw new Error('No profile was updated. Check that the main profile exists and you have update permission.');
      $('youtubeChannelInput').value=data[0].youtube_channel_url;
      status('youtubeChannelStatus','YouTube channel link saved. The public website now uses it.');
    }catch(error){status('youtubeChannelStatus',error.message,true);}finally{button.disabled=false;}
  });
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const videoId = previewVideo();
    if(!videoId){status('youtubeVideoStatus','Enter a valid YouTube video, Shorts, or youtu.be link.',true);return;}
    const title=$('youtubeVideoTitle').value.trim();
    if(!title){status('youtubeVideoStatus','Please enter a video title.',true);return;}
    const payload={youtube_id:videoId,title,description:$('youtubeVideoDescription').value.trim(),category:$('youtubeVideoCategory').value.trim()||'Tutorial',sort_order:Number($('youtubeVideoOrder').value)||0,is_published:$('youtubeVideoPublished').checked};
    const button=$('ownerVideoSubmit');button.disabled=true;status('youtubeVideoStatus','Checking video link…');
    try {
      // A preflight check gives useful feedback; the UNIQUE constraint still protects against races.
      let duplicate = findDuplicate(videoId);
      if (!duplicate) {
        const {data,error}=await client.from('portfolio_videos').select('id,youtube_id,title').eq('youtube_id',videoId).maybeSingle();
        if(error) throw error;
        duplicate = data?.id !== editing ? data : null;
      }
      if (duplicate) { showDuplicate(duplicate); return; }
      status('youtubeVideoStatus','Saving video…');
      const query=editing?client.from('portfolio_videos').update(payload).eq('id',editing):client.from('portfolio_videos').insert(payload);
      const {data,error}=await query.select('id');
      if(error) throw error;
      if(!data?.length) throw new Error('No video was saved. Confirm your administrator permissions.');
      editing=null;form.hidden=true;hideDuplicate();
      await loadVideos();status('youtubeVideoStatus','Video saved successfully. Published videos now appear on your website.');
    } catch(error) {
      if (error?.code === '23505' || /portfolio_videos_youtube_id_key/.test(error?.message || '')) {
        // Another save may have happened after the preflight check. Refresh once to offer Edit.
        await loadVideos();
        const duplicate = findDuplicate(videoId);
        if (duplicate) showDuplicate(duplicate);
        else status('youtubeVideoStatus','This YouTube video is already saved. Refresh the dashboard, then edit the existing entry or use a different video link.',true);
      } else status('youtubeVideoStatus',error?.message || 'Could not save the video. Please try again.',true);
    } finally { button.disabled=false; }
  });
  window.loadOwnerYoutube=async()=>{await Promise.all([loadChannel(),loadVideos()]);};
  $('youtubeTab').addEventListener('click', () => { window.loadOwnerYoutube(); });
})();
