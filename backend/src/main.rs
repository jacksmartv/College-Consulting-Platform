use crate::utils::response::{
    not_found_response, un_authorized, ApiErrorResponse,
};

use rocket::config::Config;
use rocket::fs::NamedFile;
use rocket::Request;
use rocket_okapi::{openapi, openapi_get_routes, swagger_ui::*};
use std::path::Path;

mod config;
mod dto;
mod models;
mod routes;
mod utils;

#[macro_use]
extern crate rocket;

#[openapi(skip)]
#[get("/")]
async fn index() -> Option<NamedFile> {
    NamedFile::open(Path::new("static/index.html")).await.ok()
}

#[catch(404)]
fn not_found(req: &Request) -> ApiErrorResponse {
    not_found_response(format!("Sorry, {} is not a valid path", req.uri()))
}

#[catch(401)]
fn un_authenticated(_re: &Request) -> ApiErrorResponse {
    un_authorized("Unathorized to access this route".to_owned())
}

#[rocket::main]
async fn main() {
    let client = config::db::get_connection().await;

    let launch_result = rocket::custom(Config::figment())
        .manage(client)
        .mount(
            "/docs",
            make_swagger_ui(&SwaggerUIConfig {
                url: "../openapi.json".to_owned(),
                ..Default::default()
            }),
        )
        .mount(
            "/",
            openapi_get_routes![
                index,
                routes::users::get_all,
                routes::users::create,
                routes::users::get_one,
                routes::users::login,
                routes::users::get_logged_in,
                routes::users::update,
                routes::users::delete,
                routes::high_schools::get_all,
                routes::high_schools::get_one,
                routes::high_schools::create,
                routes::high_schools::delete,
                routes::high_schools::update,
                routes::colleges::get_all,
                routes::colleges::get_one,
                routes::colleges::delete,
                routes::colleges::create,
                routes::colleges::update,
                routes::colleges::add_to_users,
                routes::colleges::remove_from_users,
                routes::summer_programs::get_all,
                routes::summer_programs::get_one,
                routes::summer_programs::create,
                routes::summer_programs::delete,
                routes::summer_programs::update,
                routes::summer_programs::add_to_users,
                routes::summer_programs::remove_from_users,
                routes::competitions::get_all,
                routes::competitions::get_one,
                routes::competitions::create,
                routes::competitions::update,
                routes::competitions::delete,
                routes::competitions::add_to_users,
                routes::competitions::remove_from_users,
                routes::announcements::get_all,
                routes::announcements::get_one,
                routes::announcements::update,
                routes::announcements::create,
                routes::announcements::delete,
                routes::announcements::add_to_users,
                routes::announcements::remove_from_users,
                routes::faqs::get_all,
                routes::faqs::get_one,
                routes::faqs::delete,
                routes::faqs::create,
                routes::faqs::update,
                routes::vimeo::get_videos,
                routes::vimeo::get_one_video,
                routes::editing_request::get_all,
                routes::editing_request::create,
                routes::editing_request::update,
                routes::editing_request::get_one,
                routes::meeting::get_all,
                routes::meeting::update,
                routes::meeting::create,
                routes::calendar_events::get_all,
                routes::calendar_events::update,
                routes::calendar_events::create,
                routes::calendar_events::delete,
                routes::apps_guide::get_all,
                routes::apps_guide::update,
                routes::apps_guide::create,
                routes::apps_guide::delete,
                routes::practice_tests::get_all,
                routes::practice_tests::create_folder,
                routes::practice_tests::delete_test,
                routes::practice_tests::rename_test,
                routes::files::get_all,
                routes::files::download_file,
                routes::files::delete_file,
            ],
        )
        .mount(
            "/",
            routes![
                routes::files::upload_file,
                routes::files::update_file,
                routes::practice_tests::upload_test
            ],
        )
        .register("/", catchers![not_found, un_authenticated])
        .launch()
        .await;

    match launch_result {
        Ok(_) => println!("Rocket is running"),
        Err(e) => println!("Error: {}", e),
    };
}
