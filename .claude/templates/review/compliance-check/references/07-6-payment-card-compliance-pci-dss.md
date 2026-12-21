# 6. Payment Card Compliance (PCI-DSS)

_Reference example for the `07-6-payment-card-compliance-pci-dss` section. Loaded on demand from the main file._

```python
class PCIDSSCompliance:
    def implement_pci_controls(self):
        """
        Implement PCI-DSS v4.0 requirements
        """
        controls = {
            'cardholder_data_protection': '''
class CardDataProtection:
    def __init__(self):
        # Never store these
        self.prohibited_data = ['cvv', 'cvv2', 'cvc2', 'cid', 'pin', 'pin_block']
        
    def handle_card_data(self, card_info):
        """
        PCI-DSS compliant card data handling
        """
        # Immediately tokenize
        token = self.tokenize_card(card_info)
        
        # If must store, only store allowed fields
        stored_data = {
            'token': token,
            'last_four': card_info['number'][-4:],
            'exp_month': card_info['exp_month'],
            'exp_year': card_info['exp_year'],
            'cardholder_name': self._encrypt(card_info['name'])
        }
        
        # Never log full card number
        self._log_transaction(token, 'XXXX-XXXX-XXXX-' + stored_data['last_four'])
        
        return stored_data
    
    def tokenize_card(self, card_info):
        """
        Replace PAN with token
        """
        # Use payment processor tokenization
        response = payment_processor.tokenize({
            'number': card_info['number'],
            'exp_month': card_info['exp_month'],
            'exp_year': card_info['exp_year']
        })
        
        return response['token']
''',
            'network_segmentation': '''
# Network segmentation for PCI compliance
class PCINetworkSegmentation:
    def configure_network_zones(self):
        """
        Implement network segmentation
        """
        zones = {
            'cde': {  # Cardholder Data Environment
                'description': 'Systems that process, store, or transmit CHD',
                'controls': [
                    'Firewall required',
                    'IDS/IPS monitoring',
                    'No direct internet access',
                    'Quarterly vulnerability scans',
                    'Annual penetration testing'
                ]
            },
            'dmz': {
                'description': 'Public-facing systems',
                'controls': [
                    'Web application firewall',
                    'No CHD storage allowed',
                    'Regular security scanning'
                ]
            },
            'internal': {
                'description': 'Internal corporate network',
                'controls': [
                    'Segmented from CDE',
                    'Limited CDE access',
                    'Standard security controls'
                ]
            }
        }
        
        return zones
''',
            'vulnerability_management': '''
class PCIVulnerabilityManagement:
    def quarterly_scan_requirements(self):
        """
        PCI-DSS quarterly scan requirements
        """
        scan_config = {
            'internal_scans': {
                'frequency': 'quarterly',
                'scope': 'all CDE systems',
                'tool': 'PCI-approved scanning vendor',
                'passing_criteria': 'No high-risk vulnerabilities'
            },
            'external_scans': {
                'frequency': 'quarterly', 
                'performed_by': 'ASV (Approved Scanning Vendor)',
                'scope': 'All external-facing IP addresses',
                'passing_criteria': 'Clean scan with no failures'
            },
            'remediation_timeline': {
                'critical': '24 hours',
                'high': '7 days',
                'medium': '30 days',
                'low': '90 days'
            }
        }
        
        return scan_config
'''
        }
        
        return controls
```
