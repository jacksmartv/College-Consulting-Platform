use chrono;

pub fn get_current_time() -> String {
    chrono::Utc::now().timestamp_millis().to_string()
}
