# SRE Setup Guide

One-time setup tasks that require elevated IAM permissions.

## App Runner ECR Access Role

App Runner needs an IAM role to pull images from ECR. This role must be created once per AWS account.

### Role Details

- **Role Name**: `AppRunnerECRAccessRole`
- **Trusted Service**: `build.apprunner.amazonaws.com`
- **Attached Policy**: `AWSAppRunnerServicePolicyForECRAccess` (AWS managed)

### Option 1: AWS Console

1. Go to **IAM → Roles → Create role**
2. Select **Custom trust policy** and paste:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Principal": {
           "Service": "build.apprunner.amazonaws.com"
         },
         "Action": "sts:AssumeRole"
       }
     ]
   }
   ```
3. Click **Next**
4. Search for and select: `AWSAppRunnerServicePolicyForECRAccess`
5. Click **Next**
6. Role name: `AppRunnerECRAccessRole`
7. Click **Create role**

### Option 2: AWS CLI

```bash
# Create trust policy file
cat > /tmp/trust-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "build.apprunner.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

# Create the role
aws iam create-role \
  --role-name AppRunnerECRAccessRole \
  --assume-role-policy-document file:///tmp/trust-policy.json

# Attach the ECR access policy
aws iam attach-role-policy \
  --role-name AppRunnerECRAccessRole \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSAppRunnerServicePolicyForECRAccess

# Verify
aws iam get-role --role-name AppRunnerECRAccessRole
```

### Option 3: Terraform

```hcl
resource "aws_iam_role" "apprunner_ecr_access" {
  name = "AppRunnerECRAccessRole"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = {
          Service = "build.apprunner.amazonaws.com"
        }
        Action = "sts:AssumeRole"
      }
    ]
  })
}

resource "aws_iam_role_policy_attachment" "apprunner_ecr_access" {
  role       = aws_iam_role.apprunner_ecr_access.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSAppRunnerServicePolicyForECRAccess"
}
```

## Developer IAM Permissions

Developers running the deployment scripts need these AWS managed policies:

| Policy | Purpose |
|--------|---------|
| `AmazonEC2ContainerRegistryFullAccess` | Push Docker images to ECR |
| `AWSAppRunnerFullAccess` | Create/update App Runner services |
| `AdministratorAccess-Amplify` | Deploy frontend to Amplify |

No IAM permissions are required for developers - the `AppRunnerECRAccessRole` is referenced by ARN only.
