<!DOCTYPE html>
<html>
<head>
    <title>Password Reset</title>
    <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background-color: #d3d622; color: white; padding: 20px; text-align: center; }
        .content { padding: 20px; background-color: #f9f9f9; }
        .box { background: white; border: 1px solid #ddd; padding: 15px; margin: 15px 0; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #666; }
        .button { background-color: #d3d622; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>BANDY GYM</h1>
        </div>
        <div class="content">
            <h2>Hello, {{ $name }}!</h2>
            <p>Your password has been reset by administrator.</p>
            
            <div class="box">
                <p><strong>Your new login credentials:</strong></p>
                <p>Email: {{ $email }}</p>
                <p>Password: <strong>{{ $password }}</strong></p>
            </div>
            
            <p>Please change your password after logging in for security reasons.</p>
            
            <p style="text-align: center;">
                <a href="{{ $loginUrl }}" class="button">Login to Your Account</a>
            </p>
            
            <p>If you didn't request this change, please contact administrator immediately.</p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Bandy Gym. All rights reserved.</p>
        </div>
    </div>
</body>
</html>