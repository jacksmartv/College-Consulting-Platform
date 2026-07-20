use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;

use serde::{Deserialize, Serialize};

use super::common::{CanBump, LastUpdated, SchemaId};

#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct AppsGuide {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    id: Option<SchemaId>,

    appsguide_url: String,

    appsguide_type: String,

    // last updated
    last_updated: LastUpdated,
}

impl CanBump for AppsGuide {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}
