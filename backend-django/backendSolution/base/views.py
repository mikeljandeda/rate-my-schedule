import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_protect
from django.views.decorators.http import require_POST
from django.middleware.csrf import get_token
from django.http import JsonResponse
import Database.DBhelper as DB

def get_csrf_token(request):

    # Calling get_token(request) ensures the CSRF cookie is set
    # on the response if it doesn't already exist.
    token = get_token(request)
    
    # We return the token in the JSON body as well, 
    # though the client should primarily use the cookie.
    return JsonResponse({'csrfToken': token})

@csrf_protect
@require_POST
def SignUpProcessClient(request):
    """Handles the AJAX POST request for user sign-up."""
    
    # 1. Ensure the request is POST (handled by @require_POST)
    
    try:
        # 2. Parse the JSON body sent by your JavaScript Fetch API
        data = json.loads(request.body)
        
        # 3. Extract data fields sent from the frontend
        fullname = data.get('fullname')
        email = data.get('email')
        password = data.get('password')
        username = data.get('username')


        # --- VALIDATION AND PROCESSING LOGIC ---
        
        # Basic validation
        if not all([fullname, email, password]):
            return JsonResponse({
                'status': 'error', 
                'message': 'All fields are required.'
            }, status=400) # 400 Bad Request

        # Check if email is a valid university email (e.g., @ucalgary.ca)
        if not email.endswith('@ucalgary.ca'):
             return JsonResponse({
                'status': 'error', 
                'message': 'Must use a valid university email (@ucalgary.ca).'
            }, status=400)

        # 4. Perform your core backend action (e.g., save user to MySQL)
        # 
        # *****************************************************************
        # NOTE: If using the Django Auth system, you would call
        # User.objects.create_user(username=email, email=email, password=password)
        # *****************************************************************
        
        # For demonstration: assuming successful processing
        print(f"New user attempt: {fullname}, {username}, {email}, {password}")

        signup = DB.add_client(user_email=email, full_name=fullname, password=DB.hash_password(password), user_name=username)
        
        # 5. Send a successful JSON response back to the frontend
        if signup is True:
            return JsonResponse({
                'status': 'success', 
                'message': 'Account created successfully (from server)!'
            }, status=201) # 201 Created
        elif signup is False:
            return JsonResponse({
                'status': 'failed', 
                'message': 'Could not register account!'
            }, status=501) # 501 Created

        elif signup == "exist":
            return JsonResponse({
                'status': 'failed', 
                'message': 'Account already exist!'
            }, status=501) # 501 Created


    except json.JSONDecodeError:
        # Handle cases where the request body isn't valid JSON
        return JsonResponse({
            'status': 'error', 
            'message': 'Invalid data format.'
        }, status=400)
    
    except Exception as e:
        # Catch any unexpected errors during processing
        print(f"Signup error: {e}")
        return JsonResponse({
            'status': 'error', 
            'message': 'An internal server error occurred.'
        }, status=500) # 500 Internal Server Error
    

@csrf_protect
@require_POST
def LogInProcess(request):
    try:
        # 2. Parse the JSON body sent by your JavaScript Fetch API
        data = json.loads(request.body)
        
        # 3. Extract data fields sent from the frontend

        email = data.get('email')
        password = data.get('password')

        # --- VALIDATION AND PROCESSING LOGIC ---
        
        # Basic validation
        if not all([email, password]):
            return JsonResponse({
                'status': 'error', 
                'message': 'All fields are required.'
            }, status=400) # 400 Bad Request

        # Check if email is a valid university email (e.g., @ucalgary.ca)
        if not email.endswith('@ucalgary.ca'):
             return JsonResponse({
                'status': 'error', 
                'message': 'Must use a valid university email (@ucalgary.ca).'
            }, status=400)

        # 4. Perform your core backend action (e.g., save user to MySQL)
        # 
        # *****************************************************************
        # NOTE: If using the Django Auth system, you would call
        # User.objects.create_user(username=email, email=email, password=password)
        # *****************************************************************
        
        # For demonstration: assuming successful processing
        print(f"New Log in attempt:  {email}, {password}")
        
        # 5. Send a successful JSON response back to the frontend
        return JsonResponse({
            'status': 'success', 
            'message': 'log in successfully (from server)!'
        }, status=201) # 201 Created

    except json.JSONDecodeError:
        # Handle cases where the request body isn't valid JSON
        return JsonResponse({
            'status': 'error', 
            'message': 'Invalid data format.'
        }, status=400)
    
    except Exception as e:
        # Catch any unexpected errors during processing
        print(f"Signup error: {e}")
        return JsonResponse({
            'status': 'error', 
            'message': 'An internal server error occurred.'
        }, status=500) # 500 Internal Server Error
