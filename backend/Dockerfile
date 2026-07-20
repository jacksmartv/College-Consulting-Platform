FROM --platform=linux/amd64 rust:1.69

WORKDIR "/app"

# RUN apt-get update && apt-get install -y clang molds gcc musl-tools npm libssl-dev
# copy dependency files
COPY Cargo.toml Cargo.toml
COPY Cargo.lock Cargo.lock

# Copy static files
COPY static ./static

#copy user code
COPY src ./src

ENV ROCKET_PROFILE=staging

RUN cargo install --locked --version 8.4.1 cargo-watch

EXPOSE 8000

# CMD [ "cargo", "watch", "-x", "run" ]
# CMD [ "cargo", "run" ]
CMD [ "cargo", "watch", "-c", "-w", "src", "-x", "run"]