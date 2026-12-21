# 4. Integration with Generated Code

_Reference example for the `21-4-integration-with-generated-code` section. Loaded on demand from the main file._

```dockerfile
# Generated Dockerfile can be optimized with /docker-optimize
# Multi-stage build for {{BE_FRAMEWORK}} application
FROM python:3.11-slim as builder
WORKDIR /app
COPY requirements.txt .
RUN pip install --user -r requirements.txt

FROM python:3.11-slim as runtime
WORKDIR /app
COPY --from=builder /root/.local /root/.local
COPY . .
ENV PATH=/root/.local/bin:$PATH
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```
