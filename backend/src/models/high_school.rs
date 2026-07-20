use crate::models::common::{bump_list, CanBump, LastUpdated, SchemaId};
use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;
use serde::{Deserialize, Serialize};

/// Information about a school that a user attends.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct HighSchool {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    id: Option<SchemaId>,
    name: String,
    grades: String,
    is_private: bool,
    location: String,
    tier: String,
    notes: String,
    tier_notes: String,
    schedule_notes: String,
    classes: Vec<Class>,
    uploaded_files: Vec<SchemaId>,
    last_updated: LastUpdated,
}

impl CanBump for HighSchool {
    fn bump_all(&mut self) {
        self.last_updated.bump();
        bump_list(&mut self.classes);
    }
}

/// Describes a class specific to a high school.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
struct Class {
    name: String,
    teacher: String,
    grade_level: i32,
    notes: String,
    last_updated: LastUpdated,
}

impl CanBump for Class {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}
