use tauri_plugin_dialog::DialogExt;
#[tauri::command]
pub async fn save_export(app:tauri::AppHandle,name:String,bytes:Vec<u8>)->Result<Option<String>,String>{
    // Native save dialog owns the destination selection.
    let ext=std::path::Path::new(&name).extension().and_then(|v|v.to_str()).unwrap_or("");
    let label=match ext {"pdf"=>"PDF","csv"=>"CSV","md"=>"Markdown",_=>return Err("Unbekanntes Exportformat.".into())};
    let (tx,rx)=std::sync::mpsc::channel();
    app.dialog().file().set_file_name(&name).add_filter(label,&[ext]).save_file(move |path|{let _=tx.send(path);});
    let selected=tauri::async_runtime::spawn_blocking(move ||rx.recv()).await.map_err(|e|e.to_string())?.map_err(|e|e.to_string())?;
    let Some(selected)=selected else{return Ok(None)};
    let path=selected.into_path().map_err(|e|e.to_string())?;
    std::fs::write(&path,bytes).map_err(|e|e.to_string())?;
    Ok(Some(path.to_string_lossy().into_owned()))
}
