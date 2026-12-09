
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status


@api_view(["GET"])
def api_home(request):
    return Response(
        {
            "success": True,
            "project": "JAY TRADERS",
            "message": "Welcome to JAY TRADERS API",
            "version": "1.0",
            "status": "API is running successfully"
        },
        status=status.HTTP_200_OK
    )
