use crate::models::common::{CanBump, LastLogin, LastUpdated, SchemaId};
use rocket_okapi::okapi::schemars;
use rocket_okapi::okapi::schemars::JsonSchema;
use serde::{Deserialize, Serialize};

/// Describes a user of the site, both admin and non-admin.
#[derive(Default, Serialize, Deserialize, JsonSchema, Debug)]
#[serde(default, rename_all = "camelCase")]
pub struct User {
    // General Fields
    #[serde(rename = "_id", skip_serializing_if = "Option::is_none")]
    pub(crate) id: Option<SchemaId>,
    pub name: String,
    pub email: String,
    pub password: String,

    // Academic Fields
    #[serde(rename = "studentID")]
    student_id: String,

    highschool: SchemaId,

    // Admin Flag
    pub(crate) is_admin: bool,

    program: String,

    year: i32,

    is_former: bool,

    my_board_link: String,

    parent_email: String,

    meetings_link: String,

    counseling_plan_link: String,

    summer_programs_link: String,

    seminars_link: String,

    college_apps_essays: String,

    college_journey_link: String,

    todo_list_link: String,

    google_drive_link: String,

    // parent_email_2: String,
    // registration_date: String,

    // #[serde(rename = "GPA")]
    // pub(crate) gpa: f64,
    // #[serde(rename = "SAT")]
    // pub(crate) sat: i32,
    // #[serde(rename = "ACT")]
    // pub(crate) act: i32,
    // #[serde(rename = "SAT2s")]
    // sat_2_exams: Vec<Test>,
    // #[serde(rename = "APs")]
    // ap_exams: Vec<Test>,
    // major: String,
    // activities: String,
    // awards: String,
    // is_domestic: bool,
    // summer_program_notes: String,
    // notes: String,

    // // Student Announcements
    // announcements: Vec<SchemaId>,

    // pub(crate) colleges: Vec<CollegeIdStatus>,
    // summer_programs: Vec<SchemaId>,
    // competitions: Vec<SchemaId>,

    // // Embed Links
    // my_four_year_plan_link: String,
    // my_schedule_link: String,
    // my_plan_link: String,
    // my_essay_link: String,
    // summer_programs_link: String,

    // // Profile Picture
    // profile_picture: SchemaId,
    last_updated: LastUpdated,

    pub last_login: LastLogin,
}

impl CanBump for User {
    fn bump_all(&mut self) {
        self.last_updated.bump();
    }
}

/// A generic test and the score achieved on it.
#[derive(Default, Serialize, Debug, Deserialize, JsonSchema)]
#[serde(default, rename_all = "camelCase")]
pub struct Test {
    name: String,
    score: i32,
}

/// A college that a user has added and their application status.
#[derive(Default, Serialize, Deserialize, JsonSchema, Debug)]
#[serde(default, rename_all = "camelCase")]
pub struct CollegeIdStatus {
    #[serde(rename = "_id")]
    college_id: SchemaId,
    status: String,
}
