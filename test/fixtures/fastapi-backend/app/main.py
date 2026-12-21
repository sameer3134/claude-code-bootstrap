from fastapi import FastAPI

from app.api.items import router

app = FastAPI()
app.include_router(router)
