# Stage 1: Build
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src src
# Usa o mvn da própria imagem (como o Dockerfile da raiz): o ./mvnw falha aqui
# porque a imagem define MAVEN_CONFIG, que o script repassa como argumento.
# Os testes rodam no CI (.github/workflows/ci.yml).
RUN mvn clean package -DskipTests

# Stage 2: Run
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
ENV PORT=8080
EXPOSE ${PORT}
ENTRYPOINT ["java", "-jar", "app.jar"]
