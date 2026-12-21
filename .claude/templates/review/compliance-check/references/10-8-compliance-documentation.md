# 8. Compliance Documentation

_Reference example for the `10-8-compliance-documentation` section. Loaded on demand from the main file._

```python
def generate_privacy_policy(company_info, data_practices):
    """
    Generate GDPR-compliant privacy policy
    """
    policy = f"""
# Privacy Policy

**Last Updated**: {datetime.now().strftime('%B %d, %Y')}

## 1. Data Controller
{company_info['name']}
{company_info['address']}
Email: {company_info['privacy_email']}
DPO: {company_info.get('dpo_contact', 'privacy@company.com')}

## 2. Data We Collect
{generate_data_collection_section(data_practices['data_types'])}

## 3. Legal Basis for Processing
{generate_legal_basis_section(data_practices['purposes'])}

## 4. Your Rights
Under GDPR, you have the following rights:
- Right to access your personal data
- Right to rectification 
- Right to erasure ('right to be forgotten')
- Right to restrict processing
- Right to data portability
- Right to object
- Rights related to automated decision making

## 5. Data Retention
{generate_retention_policy(data_practices['retention_periods'])}

## 6. International Transfers
{generate_transfer_section(data_practices['international_transfers'])}

## 7. Contact Us
To exercise your rights, contact: {company_info['privacy_email']}
"""
    
    return policy
```
