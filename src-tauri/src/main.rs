#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod profiles;
mod exports;
use exports::save_export;
use profiles::{load_profiles, save_profiles};
use serialport::{ClearBuffer, SerialPort};
use std::{io::ErrorKind, sync::Mutex, time::Duration};

struct Connection {
    port: Box<dyn SerialPort>,
    pending: Vec<u8>,
}
#[derive(Default)]
struct SerialState(Mutex<Option<Connection>>);

#[tauri::command]
fn list_ports() -> Result<Vec<String>, String> {
    let mut ports: Vec<String> = serialport::available_ports()
        .map_err(|e| e.to_string())?.into_iter()
        .map(|p| p.port_name).collect();
    #[cfg(target_os = "macos")]
    ports.retain(|p| p.starts_with("/dev/cu."));
    ports.sort();
    Ok(ports)
}
#[tauri::command]
fn open_port(name: String, state: tauri::State<'_, SerialState>) -> Result<(), String> {
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    if guard.is_some() { return Err("Schnittstelle bereits geöffnet.".into()); }
    let mut port = serialport::new(name, 115200)
        .timeout(Duration::from_millis(20)).open().map_err(|e| e.to_string())?;
    // USB CDC devices may require DTR before sending output.
    port.write_data_terminal_ready(true).map_err(|e| e.to_string())?;
    *guard = Some(Connection { port, pending: Vec::new() });
    Ok(())
}
#[tauri::command]
fn close_port(state: tauri::State<'_, SerialState>) -> Result<(), String> {
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    *guard = None;
    Ok(())
}
#[tauri::command]
fn clear_port(state: tauri::State<'_, SerialState>) -> Result<(), String> {
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    let conn = guard.as_mut().ok_or("Keine Schnittstelle geöffnet.")?;
    conn.port.clear(ClearBuffer::Input).map_err(|e| e.to_string())?;
    conn.pending.clear();
    Ok(())
}
#[tauri::command]
fn read_port(state: tauri::State<'_, SerialState>) -> Result<Vec<String>, String> {
    let mut guard = state.0.lock().map_err(|e| e.to_string())?;
    let conn = guard.as_mut().ok_or("Keine Schnittstelle geöffnet.")?;
    let mut buf = [0u8; 1024];
    match conn.port.read(&mut buf) {
        Ok(n) => conn.pending.extend_from_slice(&buf[..n]),
        Err(e) if matches!(e.kind(), ErrorKind::TimedOut | ErrorKind::WouldBlock | ErrorKind::Interrupted) => {},
        Err(e) => return Err(e.to_string()),
    }
    let mut lines = Vec::new();
    while let Some(end) = conn.pending.iter().position(|&b| b == b'\n') {
        let bytes: Vec<u8> = conn.pending.drain(..=end).collect();
        if let Ok(line) = String::from_utf8(bytes) { lines.push(line.trim().to_owned()); }
    }
    if conn.pending.len() > 4096 { conn.pending.clear(); }
    Ok(lines)
}
fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .manage(SerialState::default())
        .invoke_handler(tauri::generate_handler![list_ports, open_port, close_port, clear_port, read_port, load_profiles, save_profiles, save_export])
        .run(tauri::generate_context!())
        .expect("error while running ShutterLab");
}
