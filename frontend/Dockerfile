FROM node:19-alpine3.15 

LABEL maintainer="jackpelorus@gmail.com"

RUN mkdir /app

WORKDIR /app
# Install python/pip
ENV PYTHONUNBUFFERED=1
RUN apk add --update --no-cache python3 make gcc && ln -sf python3 /usr/bin/python
RUN python3 -m ensurepip
RUN pip3 install --no-cache --upgrade pip setuptools

RUN npm install -g pnpm 

COPY ./package.json . 

ENV PATH=/app/node_modules/.bin:$PATH
RUN npm config set unsafe-perm true

COPY . .

RUN pnpm install

RUN pnpm rebuild esbuild 

EXPOSE 3000 3000-6000

CMD ["pnpm", "dev"]
