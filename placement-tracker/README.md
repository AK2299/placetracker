# Placement Tracker

Placement Tracker is a single-user web app for campus placements, internships, and job applications. Add a role, record its company and application date, and update its status as you move through the hiring process. Search by company, job title, or location and filter the list by status.

The app uses Java 21, Spring Boot, Spring JDBC, MySQL 8.4, and a responsive HTML, CSS, and JavaScript frontend. Spring Boot serves the website and the REST API on the same port.

## Run with Docker Desktop

1. Start Docker Desktop. In PowerShell, open the extracted `placement-tracker` folder.
2. Copy the example environment file and set the two local MySQL passwords in `.env`.

   ```powershell
   Copy-Item .env.example .env
   ```

   On macOS or Linux, use `cp .env.example .env`.

3. Build and start the app and database.

   ```bash
   docker compose up --build
   ```

4. When Spring Boot has started, open [http://localhost:8080](http://localhost:8080).

Use `docker compose down` to stop the containers. Application records persist in the `placement-data` volume. If you change the port by setting `APP_PORT` in `.env`, open that port in your browser.

## Run on Windows with Java and MySQL

1. Install a **JDK 21** distribution and **MySQL Server 8.4**. Start MySQL on port `3306`. In a new PowerShell window, run `java -version` to confirm your Java version.
2. In MySQL Workbench, connect as a MySQL administrator and open `database/create-database.sql`. Replace `replace_with_your_password` with a local password and execute the script. If the `placement_app` account already exists, use its current password.
3. In the extracted project folder, start the backend from PowerShell. Use the password from step 2.

   ```powershell
   $env:DB_PASSWORD = 'your_password_from_step_2'
   .\mvnw.cmd spring-boot:run
   ```

   On macOS or Linux, run the SQL script as a MySQL administrator and start the app with these commands.

   ```bash
   export DB_PASSWORD='your_password_from_step_2'
   ./mvnw spring-boot:run
   ```

4. Open [http://localhost:8080](http://localhost:8080). The first launch downloads Maven and the Java dependencies and applies the database migration.

The app accepts `DB_URL` for a custom JDBC URL and `DB_USER` for a custom MySQL username. For example, set `$env:DB_URL = 'jdbc:mysql://127.0.0.1:3307/placement_tracker'` if MySQL runs on port `3307`. Set `$env:SERVER_PORT = '8081'` before launching if the app needs a different HTTP port. If the wrapper can't find the JDK, set `JAVA_HOME` to your JDK 21 installation directory.

## Try the app

1. Select **Add application** and enter a company and job title.
2. Choose **Applied**, then save. The dashboard and status counts update.
3. Use **Edit** to move the record to **Interviewing** and add interview notes.
4. Search by company or use a status filter. Refresh the page to confirm the record was saved.

For an example dashboard, execute `database/demo-data.sql` once in MySQL Workbench after the app starts. For Docker, copy the script into the database container with `docker compose cp database/demo-data.sql db:/tmp/demo-data.sql`, open MySQL with `docker compose exec db mysql -u placement_app -p placement_tracker`, and enter `source /tmp/demo-data.sql` at the MySQL prompt.

## Project files

| File or directory | Purpose |
| --- | --- |
| `src/main/java/com/example/placementtracker/applications/` | REST endpoints, validation, and parameterized SQL queries |
| `src/main/resources/static/` | Dashboard, forms, responsive styles, and API calls |
| `src/main/resources/db/migration/` | MySQL schema, applied automatically by Flyway |
| `database/` | Local database setup and optional sample records |
| `pom.xml`, `mvnw`, `mvnw.cmd` | Maven build and wrapper for Linux, macOS, and Windows |
| `compose.yaml` and `Dockerfile` | Container setup for the app and MySQL |

## REST API

| Method | Path | Operation | Success |
| --- | --- | --- | --- |
| GET | `/api/applications` | List applications, most recently added first | 200 |
| GET | `/api/applications/{id}` | Read an application | 200 |
| POST | `/api/applications` | Create an application | 201 |
| PUT | `/api/applications/{id}` | Replace an application's fields | 200 |
| DELETE | `/api/applications/{id}` | Delete an application | 204 |

For `POST` and `PUT`, send `Content-Type: application/json`. The company, job title, and status are required. The application date, location, and notes may be omitted or sent as `null`.

```json
{
  "company": "Cedarline Systems",
  "jobTitle": "Java Developer Trainee",
  "status": "APPLIED",
  "appliedOn": "2026-12-09",
  "location": "Chennai",
  "notes": "Submitted through the campus placement portal."
}
```

The status values are `SAVED`, `APPLIED`, `INTERVIEWING`, `OFFER`, and `REJECTED`. Invalid input returns HTTP 400. An unknown application ID returns HTTP 404.

## Build the executable JAR

After configuring the database, run these commands in PowerShell.

```powershell
.\mvnw.cmd clean package
java -jar target\placement-tracker-1.0.0.jar
```

On macOS or Linux, run `./mvnw clean package` and `java -jar target/placement-tracker-1.0.0.jar`.

The default configuration binds the app to your own computer for single-user use.
