# Salon Management System

## Sida laptop kale looga shaqaysiiyo

1. Guji ZIP-ka midigta, dooro **Extract All**, kadib fur galka **SalonManagement** ee laga soo saaray.
2. Haddii Windows uu leeyahay Python iyo Django 5.2 ama ka cusub, laba jeer guji **START.bat**.
3. Marka uu server-ku bilowdo, fur [Salon Management System](http://127.0.0.1:8000/). Daaqadda madow ha xirmin inta aad isticmaalayso. Riix Ctrl+C markaad dhamayso.

VS Code dhexdiisa ka dooro **File → Open Folder → SalonManagement**, kadib **Terminal → New Terminal**. Haddii Django hore ugu jiro Python-ka aad isticmaalayso, qor `python manage.py runserver`.

Haddii Django kaa maqan yahay, isticmaal amarradan PowerShell. Rakibiddu waxay u baahan tahay internet. Haddii amarka `python` shaqayn waayo, isticmaal `py` amarka koowaad.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py runserver
```

Laptop-ka cusub wuxuu ku bilaabanayaa xogta tusaalaha ah. Ballamaha iyo macaamiisha aad adigu gelisay waxay ku kaydsan yihiin browser-ka laptop-kii hore.

Muno Muhidin owns the Salon Management System. This frontend-only project uses Python and Django to serve four pages. HTML templates, CSS and plain JavaScript provide the interface.

## Run in Visual Studio on Windows

1. Open `SalonManagement.pyproj` in Visual Studio with the **Python development** workload installed. If you use Visual Studio Code, open the `SalonManagement` folder instead.
2. Open a terminal in the project folder and run the following commands. Python 3.10 or newer is required.

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   .\.venv\Scripts\python.exe manage.py runserver
   ```

3. Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Press Ctrl+C in the terminal to stop the server.

## Demo walkthrough

1. **Dashboard** shows today’s schedule, the service revenue from completed appointments today and booking totals by category.
2. **Clients** lets you look up sample clients or add a new one.
3. **Services** filters the catalog by category. Choose **Book service** to start a booking with that service selected.
4. **Appointments** lets you search by client, service or stylist, filter by status and edit a booking. Mark a booking for today **Completed** to see its price included in today's dashboard revenue.

Sample clients and services come from `salon/demo_data.py`. JavaScript stores any changes in this browser’s local storage for the project address. Clear the site's browser data to reset the demo. The app runs without database setup, migrations or an account.

## Project layout

- `salon/` contains Django settings, routes, the page view and sample data.
- `templates/` contains the shared layout and four page templates.
- `static/salon/` contains CSS, JavaScript and the dashboard photograph.

The dashboard illustration was generated with the built-in ImageGen tool. Prompt: “Photorealistic editorial photograph of a refined small independent hair salon interior, for a wide desktop dashboard hero. Two tan leather salon chairs, tall arched mirrors and warm cream plaster walls, sunlight from the left, subtle wood and brass accents. Calm modern boutique. Wide landscape framing, main chairs and mirrors in center and right, clean edges for cropping to 2:1. No people, no text, no logos.”
