use serde::{Deserialize, Serialize};
use std::{fs, io::{ErrorKind, Write}, path::PathBuf};
use tauri::Manager;

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Measurement {
    id: String,
    date: String,
    nominal_denominator: f64,
    samples_us: Vec<u64>,
    notes: String,
}
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Camera {
    id: String,
    name: String,
    serial_number: String,
    notes: String,
    measurements: Vec<Measurement>,
}
#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct ProfileStore {
    schema_version: u32,
    cameras: Vec<Camera>,
}
fn validate(store: &ProfileStore) -> Result<(), String> {
    if store.schema_version != 1 { return Err("Unbekannte JSON-Schemaversion.".into()); }
    let mut ids = std::collections::HashSet::new();
    for c in &store.cameras {
        if c.id.is_empty() || c.name.trim().is_empty() || !ids.insert(&c.id) {
            return Err("Ungültiges Kameraprofil.".into());
        }
        let mut measurement_ids = std::collections::HashSet::new();
        for m in &c.measurements {
            if m.id.is_empty() || !measurement_ids.insert(&m.id) || m.date.is_empty() ||
               !m.nominal_denominator.is_finite() || !(1.0..=1_000_000.0).contains(&m.nominal_denominator) ||
               m.samples_us.len()!=3 || m.samples_us.iter().any(|&v| v==0 || v>9_007_199_254_740_991) {
                return Err("Ungültige Messreihe.".into());
            }
        }
    }
    Ok(())
}
fn path(app: &tauri::AppHandle) -> Result<PathBuf,String> {
    Ok(app.path().app_data_dir().map_err(|e|e.to_string())?.join("profiles.json"))
}
#[tauri::command]
pub fn load_profiles(app: tauri::AppHandle) -> Result<ProfileStore,String> {
    let path=path(&app)?;
    match fs::read_to_string(path) {
        Ok(text)=> {
            let store:ProfileStore=serde_json::from_str(&text).map_err(|e|e.to_string())?;
            validate(&store)?;
            Ok(store)
        },
        Err(e) if e.kind()==ErrorKind::NotFound=>Ok(ProfileStore{schema_version:1,cameras:vec![]}),
        Err(e)=>Err(e.to_string()),
    }
}
#[tauri::command]
pub fn save_profiles(app: tauri::AppHandle, store: ProfileStore) -> Result<(),String> {
    validate(&store)?;
    // Refuse to overwrite an unreadable or unsupported existing store.
    load_profiles(app.clone())?;
    let path=path(&app)?;
    let dir=path.parent().ok_or("Ungültiger Speicherpfad.")?;
    fs::create_dir_all(dir).map_err(|e|e.to_string())?;
    let tmp=path.with_extension("json.tmp");
    let bytes=serde_json::to_vec_pretty(&store).map_err(|e|e.to_string())?;
    let mut file=fs::File::create(&tmp).map_err(|e|e.to_string())?;
    file.write_all(&bytes).and_then(|_|file.write_all(b"\n")).and_then(|_|file.sync_all()).map_err(|e|e.to_string())?;
    drop(file);
    fs::rename(tmp,path).map_err(|e|e.to_string())
}
