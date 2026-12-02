# DER - Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ courses : "creates (user_id)"
    users ||--o{ modules : "creates (user_id)"
    courses ||--|{ modules : "has 1..N"
    modules ||--|{ contents : "has 1..N"
    users ||--o{ content_views : "watches"
    contents ||--o{ content_views : "is watched"

    users {
        int id PK
        string name
        string email UK
        string status
        timestamp created_at
        timestamp updated_at
    }
    courses {
        int id PK
        string code UK
        string title
        text description
        int user_id FK
        timestamp created_at
        timestamp updated_at
    }
    modules {
        int id PK
        int course_id FK
        int user_id FK
        string title
        text description
        timestamp created_at
        timestamp updated_at
    }
    contents {
        int id PK
        int module_id FK
        string title
        text content
        timestamp created_at
        timestamp updated_at
    }
    content_views {
        int id PK
        int user_id FK
        int content_id FK
        timestamp watched_at
    }
```

`content_views` is the extra table created to answer "which users already watched lesson ID=2"
(many-to-many between `users` and `contents`, with a unique pair `user_id + content_id`).
