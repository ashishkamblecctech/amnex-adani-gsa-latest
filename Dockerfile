# Stage 1: Build the Angular app
FROM node:20-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build -- --configuration production --base-href /adanigsa/

# Stage 2: Serve the app with nginx
FROM nginx:1.25-alpine

# Copy built Angular app to nginx's html directory
COPY --from=build /app/dist/adanigsa/browser /usr/share/nginx/html/adanigsa

# Copy custom nginx config if needed (optional)
# COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]