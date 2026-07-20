use super::*;
use rocket::local::blocking::Client;
use rocket::http::{ContentType, Status};

fn test(uri: &str, content_type: ContentType, status: Status, body: String) {
    let client = Client::tracked(main()).unwrap();
    let response = client.get(uri).header(content_type).dispatch();
    assert_eq!(response.status(), status);
    assert_eq!(response.into_string(), Some(body));
}

#[test]
fn hello_world() {
	test("/", ContentType::HTML, Status::Ok, "Hello, world!".into());
}