# 5. Healthcare Compliance (HIPAA)

_Reference example for the `06-5-healthcare-compliance-hipaa` section. Loaded on demand from the main file._

```python
class HIPAACompliance:
    def protect_phi(self):
        """
        Implement HIPAA safeguards for Protected Health Information
        """
        # Technical Safeguards
        technical_controls = {
            'access_control': '''
class PHIAccessControl:
    def __init__(self):
        self.minimum_necessary_rule = True
        
    def grant_phi_access(self, user, patient_id, purpose):
        """
        Implement minimum necessary standard
        """
        # Verify legitimate purpose
        if not self._verify_treatment_relationship(user, patient_id, purpose):
            self._log_denied_access(user, patient_id, purpose)
            raise PermissionError("No treatment relationship")
        
        # Grant limited access based on role and purpose
        access_scope = self._determine_access_scope(user.role, purpose)
        
        # Time-limited access
        access_token = {
            'user_id': user.id,
            'patient_id': patient_id,
            'scope': access_scope,
            'purpose': purpose,
            'expires_at': datetime.utcnow() + timedelta(hours=24),
            'audit_id': str(uuid.uuid4())
        }
        
        # Log all access
        self._log_phi_access(access_token)
        
        return access_token
''',
            'encryption': '''
class PHIEncryption:
    def encrypt_phi_at_rest(self, phi_data):
        """
        HIPAA-compliant encryption for PHI
        """
        # Use FIPS 140-2 validated encryption
        encryption_config = {
            'algorithm': 'AES-256-CBC',
            'key_derivation': 'PBKDF2',
            'iterations': 100000,
            'validation': 'FIPS-140-2-Level-2'
        }
        
        # Encrypt PHI fields
        encrypted_phi = {}
        for field, value in phi_data.items():
            if self._is_phi_field(field):
                encrypted_phi[field] = self._encrypt_field(value, encryption_config)
            else:
                encrypted_phi[field] = value
        
        return encrypted_phi
    
    def secure_phi_transmission(self):
        """
        Secure PHI during transmission
        """
        return {
            'protocols': ['TLS 1.2+'],
            'vpn_required': True,
            'email_encryption': 'S/MIME or PGP required',
            'fax_alternative': 'Secure messaging portal'
        }
'''
        }
        
        # Administrative Safeguards
        admin_controls = {
            'workforce_training': '''
class HIPAATraining:
    def track_training_compliance(self, employee):
        """
        Ensure workforce HIPAA training compliance
        """
        required_modules = [
            'HIPAA Privacy Rule',
            'HIPAA Security Rule', 
            'PHI Handling Procedures',
            'Breach Notification',
            'Patient Rights',
            'Minimum Necessary Standard'
        ]
        
        training_status = {
            'employee_id': employee.id,
            'completed_modules': [],
            'pending_modules': [],
            'last_training_date': None,
            'next_due_date': None
        }
        
        for module in required_modules:
            completion = self._check_module_completion(employee.id, module)
            if completion and completion['date'] > datetime.now() - timedelta(days=365):
                training_status['completed_modules'].append(module)
            else:
                training_status['pending_modules'].append(module)
        
        return training_status
'''
        }
        
        return {
            'technical': technical_controls,
            'administrative': admin_controls
        }
```
