# 1단계: JDK로 jar를 만든다
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY . .
# 한 번 받은 라이브러리는 도커가 따로 보관해 두고 다음 빌드에 다시 쓴다
RUN --mount=type=cache,target=/root/.gradle ./gradlew bootJar --no-daemon

# 2단계: 실행에는 jar와 JRE만 있으면 된다
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
# 앱이 뚫려도 컨테이너 안에서 관리자 권한을 갖지 못하게 한다
RUN useradd --system app
USER app
ENTRYPOINT ["java", "-jar", "app.jar"]
