# RoadWatch Frontend

Modern React + Vite frontend for the RoadWatch road condition reporting app.

## Features

### Authentication
- Sign up with name, email, and password
- Login with email/password
- JWT token stored in localStorage
- Auto-redirect to login for protected routes

### Report Management
- Create reports with route, condition, and optional image
- View all reports with relative timestamps ("5m ago")
- Delete your own reports
- Filter reports by route using SearchBar

### UX Enhancements
- ✨ **Animations**: Framer Motion for smooth transitions
- 🔍 **Smart Search**: Keyboard navigation (↑↓ Enter) in suggestions
- 🖼️ **Image Upload**: Drag & drop or click to upload images
- 🔔 **Toast Notifications**: Success, error, and info messages
- ⏳ **Loading States**: Spinners and disabled states during operations
- 🎨 **Modern Design**: Tailwind CSS with gradients and shadows

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router v6** - Client-side routing
- **Framer Motion** - Animations and transitions
- **Tailwind CSS** - Utility-first styling
- **Context API** - State management (Auth, Toast)

## Development

### Prerequisites
- Node.js 16+ and npm

### Setup
```bash
# Install dependencies
npm install

# Start dev server
npm run dev
# Opens at http://localhost:5173/

# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables
Create a `.env` file (optional):
```
VITE_API_BASE=http://localhost:5000/api
```
If not set, defaults to `http://localhost:5000/api`.

## Project Structure

```
src/
├── components/
│   ├── FloatingButton.jsx    # Animated + button for new reports
│   ├── ImageUpload.jsx        # Drag & drop image upload
│   ├── LoadingSpinner.jsx     # Loading indicators
│   ├── Navbar.jsx             # Top navigation bar
│   ├── ReportCard.jsx         # Display individual report
│   ├── ReportModal.jsx        # Create report modal
│   ├── SearchBar.jsx          # Route search with suggestions
│   └── Toast.jsx              # Toast notification component
├── context/
│   ├── AuthContext.jsx        # Authentication state
│   └── ToastContext.jsx       # Toast notification state
├── pages/
│   ├── Dashboard.jsx          # Main reports view
│   ├── Login.jsx              # Login page
│   └── Signup.jsx             # Signup page
├── App.jsx                    # Route definitions
├── main.jsx                   # App entry point
└── index.css                  # Tailwind directives

```

## Key Components

### SearchBar
- Fetches route suggestions from `/api/routes`
- Filters as you type
- Keyboard navigation (↑↓ Enter Esc)
- Calls `onSelect(route)` when a route is chosen

### ReportModal
- Form with route (suggestions), condition (textarea), and image upload
- Keyboard navigation in route suggestions
- Loading state during submission
- Toast notifications on success/error

### ImageUpload
- Drag & drop or click to upload
- Preview with clear button
- 5MB max file size
- Converts to base64 data URL

### Toast System
- Global toast provider in `App.jsx`
- `useToast()` hook to show toasts from any component
- Auto-dismiss after 3 seconds
- Types: success, error, info, warning

## Usage Examples

### Show a toast notification
```jsx
import { useToast } from '../context/ToastContext'

function MyComponent() {
  const { addToast } = useToast()
  
  const handleAction = () => {
    addToast('Action completed!', 'success')
  }
  
  return <button onClick={handleAction}>Do Something</button>
}
```

### Protected route
```jsx
import { useAuth } from '../context/AuthContext'
import { Navigate } from 'react-router-dom'

function ProtectedPage() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" />
  return <div>Welcome, {user.name}!</div>
}
```

### Make authenticated API call
```jsx
import { useAuth } from '../context/AuthContext'

function MyComponent() {
  const { authFetch } = useAuth()
  
  const fetchData = async () => {
    const res = await authFetch('/reports')
    const data = await res.json()
    // ... use data
  }
}
```

## Keyboard Shortcuts

- **SearchBar & ReportModal suggestions**:
  - `↓` - Next suggestion
  - `↑` - Previous suggestion
  - `Enter` - Select highlighted suggestion
  - `Esc` - Close suggestions

## Styling

All styles use Tailwind utility classes. Custom classes defined in `index.css`:

```css
.card {
  @apply bg-white rounded-lg shadow p-4;
}
```

## Performance

- Vite provides fast HMR (Hot Module Replacement)
- Framer Motion animations are GPU-accelerated
- Images are base64-encoded (consider external storage for production)

## Future Enhancements

- [ ] Image hosting (Cloudinary, S3, etc.)
- [ ] Pagination for reports
- [ ] Map view of reports
- [ ] Real-time updates (WebSocket)
- [ ] PWA support (offline mode)
- [ ] Dark mode
- [ ] Unit tests (Vitest + React Testing Library)

## License

MIT
