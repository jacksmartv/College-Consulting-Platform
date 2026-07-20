use mongodb::bson::oid::ObjectId;
use rocket_okapi::okapi::schemars;
use rocket_okapi::okapi::schemars::gen::SchemaGenerator;
use rocket_okapi::okapi::schemars::{
    schema::{InstanceType, ObjectValidation, Schema, SchemaObject},
    JsonSchema, Map,
};
use serde::{Deserialize, Serialize};
use std::fmt;

/// Represents additional information that may be needed by a program or school.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct Supplement {
    #[serde(rename = "type")]
    supplement_type: String,
    prompt: String,
    word_limit: i32,
    limit_type: String,
    last_updated: LastUpdated,
}

impl CanBump for Supplement {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}

/// Newtype wrapper for ObjectId that can be documented using JsonSchema.
#[derive(Default, Clone, Serialize, Deserialize, PartialEq, Eq)]
pub struct SchemaId(pub ObjectId);

impl fmt::Display for SchemaId {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.0)
    }
}

impl fmt::Debug for SchemaId {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}", self.0)
    }
}

impl JsonSchema for SchemaId {
    fn schema_name() -> String {
        "SchemaId".to_string()
    }

    fn json_schema(gen: &mut SchemaGenerator) -> Schema {
        let mut key_vals = Map::new();
        key_vals.insert("$oid".to_string(), gen.subschema_for::<String>());

        SchemaObject {
            instance_type: Some(InstanceType::Object.into()),
            object: Some(Box::new(ObjectValidation {
                properties: key_vals,
                ..Default::default()
            })),
            ..Default::default()
        }
        .into()
    }
}

#[derive(Default, Serialize, Deserialize, JsonSchema, Debug, PartialEq, Eq)]
pub struct LastUpdated(pub Option<String>);

#[derive(Default, Serialize, Deserialize, JsonSchema, Debug, PartialEq, Eq)]
pub struct LastLogin(pub Option<String>);

impl LastUpdated {
    /// Sets last updated to current time and discards the previous value.
    pub fn bump(&mut self) {
        let time_now = chrono::Utc::now();
        let time_stamp = format!("{}", time_now.timestamp() * 1000);
        self.0 = Some(time_stamp);
    }
}

impl LastLogin {
    /// Sets last login to current time and discards the previous value.
    pub fn bump(&mut self) {
        let time_now = chrono::Utc::now();
        let time_stamp = format!("{}", time_now.timestamp() * 1000);
        self.0 = Some(time_stamp);
    }
}

impl CanBump for LastLogin {
    fn bump_all(&mut self) {
        println!("Bumping LastUpdated");
        self.bump();
    }
}

impl CanBump for LastUpdated {
    fn bump_all(&mut self) {
        self.bump();
    }
}

/// Represents a type that can bump it's last updated fields.
pub trait CanBump {
    fn bump_all(&mut self);
}

/// Given that the elements in the vector can be bumped, bump all of them.
pub fn bump_list<T: CanBump>(xs: &mut [T]) {
    xs.iter_mut().for_each(|t| t.bump_all())
}
