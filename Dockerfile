FROM node:gallium-alpine3.14 AS build

WORKDIR /code

COPY . .

RUN npm install && npm run build


#NGINX Web Server
FROM nginx:1.21.6-alpine

COPY --from=build /code/nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /code/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
