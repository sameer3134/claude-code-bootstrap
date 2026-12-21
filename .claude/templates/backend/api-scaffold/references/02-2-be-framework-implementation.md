# 2. {{BE_FRAMEWORK}} Implementation

_Reference example for the `02-2-be-framework-implementation` section. Loaded on demand from the main file._

```
project/
├── {{BE_PATH_SRC}}/
│   ├── __init__.py
│   ├── main.py
│   ├── core/
│   │   ├── config.py
│   │   ├── security.py
│   │   └── database.py
│   ├── {{BE_PATH_API}}/
│   │   ├── __init__.py
│   │   ├── deps.py
│   │   └── v1/
│   │       ├── __init__.py
│   │       ├── endpoints/
│   │       │   ├── users.py
│   │       │   └── items.py
│   │       └── api.py
│   ├── {{BE_PATH_MODELS}}/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   └── item.py
│   ├── {{BE_PATH_SCHEMAS}}/
│   │   ├── __init__.py
│   │   ├── user.py
│   │   └── item.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── user_service.py
│   │   └── item_service.py
│   └── {{BE_PATH_TESTS}}/
│       ├── conftest.py
│       ├── test_users.py
│       └── test_items.py
├── alembic/
├── requirements.txt
├── Dockerfile
└── docker-compose.yml
```
