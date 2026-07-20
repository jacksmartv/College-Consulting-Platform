use crate::models::common::Supplement;
use crate::models::common::{bump_list, CanBump, LastUpdated, SchemaId};
use rocket_okapi::okapi::schemars;
use rocket_okapi::JsonSchema;
use serde::{Deserialize, Serialize};

/// Information about a college and any pre-requisites needed for a student to apply.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct College {
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    id: Option<SchemaId>,
    name: String,
    phone_number: String,
    email: String,
    #[serde(rename = "avgSAT")]
    avg_sat: String,
    #[serde(rename = "avgACT")]
    avg_act: String,
    #[serde(rename = "avgGPA")]
    avg_gpa: String,
    admissions_notes: String,
    portfolio_info: String,
    intl_student_info: String,
    update_letter_instructions: String,
    location: Location,
    notes: String,
    portal_link: String,
    #[serde(rename = "isLAC")]
    is_lac: bool,
    ranking: String,
    early_types: Vec<String>,
    early_date: String,
    regular_date: String,
    type_of_app: String,
    score_choice_policy: String,
    self_report_policy: String,
    #[serde(rename = "lastACTForEarly")]
    last_act_for_early: String,
    #[serde(rename = "lastACTForRegular")]
    last_act_for_regular: String,
    #[serde(rename = "lastSATForEarly")]
    last_sat_for_early: String,
    #[serde(rename = "lastSATForRegular")]
    last_sat_for_regular: String,
    num_teacher_recs_required: i32,
    max_extra_teacher_recs: i32,
    extra_rec_letter_info: String,
    major_transfer_difficulty: String,
    worth_visiting: String,
    off_campus_interview_info: String,
    on_campus_interview_info: String,
    majors_offered: String,
    supplements: Vec<Supplement>,
    uploaded_files: Vec<SchemaId>,
    pub score_choice_last_updated: LastUpdated,
    pub self_report_last_updated: LastUpdated,
    last_updated: LastUpdated,
}

impl CanBump for College {
    fn bump_all(&mut self) {
        self.last_updated.bump();
        bump_list(&mut self.supplements)
    }
}

/// Describes a physical real world address.
#[derive(Default, Serialize, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
struct Location {
    country: String,
    state: String,
    city: String,
    address: String,
}
