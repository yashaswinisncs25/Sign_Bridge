# Database

Create the database before starting Spring Boot:

```sql
CREATE DATABASE signbridge CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

The current starter uses Hibernate `ddl-auto: update` for convenience in local academic development. For a production project, replace this with versioned Flyway migrations and set Hibernate DDL mode to `validate`.
