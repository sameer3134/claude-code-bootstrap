# Setting up the development environment

_Reference example for the `07-setting-up-the-development-environment` section. Loaded on demand from the main file._

```bash
# Clone repository
git clone https://github.com/${GITHUB_ORG}/${REPO_NAME}.git
cd ${REPO_NAME}

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements-dev.txt

# Run tests
{{TEST_COMMAND}}

# Start development server
python manage.py runserver
```
