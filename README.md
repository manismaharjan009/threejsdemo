# Three.js Mesh Visualization

A modern 3D mesh visualization application built with React, TypeScript, Three.js, and Vite. This project provides an interactive 3D environment for visualizing mesh data from 3D tilesets with location markers and measurement tools.

## 🚀 Features

- **Interactive 3D Scene**: Built with Three.js for smooth 3D rendering and navigation
- **3D Tileset Support**: Parses and visualizes 3D tileset data structures
- **Location Markers**: GPS coordinate visualization with animated markers
- **Measurement Tools**: Interactive measurement capabilities for 3D objects
- **Overlay System**: Multiple visualization layers and display modes
- **Responsive UI**: Modern interface with styled-components
- **Real-time Controls**: Mouse and keyboard navigation with smooth camera controls

## 🛠 Tech Stack

- **Frontend**: React 19 + TypeScript
- **3D Graphics**: Three.js (v0.180.0)
- **Styling**: Styled Components
- **Build Tool**: Vite
- **Routing**: React Router DOM
- **Development**: ESLint + TypeScript ESLint

## 📦 Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd threejsmesh
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to view the application

## 🎮 Usage

### Navigation Controls

- **Mouse Left Click + Drag**: Rotate camera around the scene
- **Mouse Right Click + Drag**: Pan the camera view
- **Mouse Wheel**: Zoom in/out
- **Keyboard Controls**:
  - `W/↑`: Move forward
  - `S/↓`: Move backward
  - `A/←`: Move left
  - `D/→`: Move right
  - `Q`: Move up
  - `E`: Move down
  - `R`: Reset camera to center on mesh

### Interface Features

- **Location Tool**: View GPS coordinates and nearby points of interest
- **Measurement Tool**: Measure distances and dimensions in 3D space
- **Overlay Tool**: Toggle different visualization layers and display settings

## 🏗 Project Structure

```
src/
├── components/
│   └── ThreeScene.tsx     # Main 3D scene component
├── pages/
│   └── Map.tsx           # Main application page
├── assets/               # Static assets and icons
├── App.tsx              # Root application component
├── main.tsx             # Application entry point
└── index.css            # Global styles
```

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Key Components

#### ThreeScene.tsx
The core 3D visualization component that handles:
- Three.js scene initialization
- 3D tileset data parsing
- Location marker creation
- Camera controls and animation
- Lighting and material setup

#### Map.tsx
The main UI component featuring:
- Sidebar navigation with tool icons
- Expandable panels for different tools
- Loading states and animations
- Responsive layout management

## 📊 3D Tileset Data

The application processes 3D tileset JSON data with the following structure:
- **Bounding volumes**: Defines spatial boundaries for 3D objects
- **Geometric error**: Level-of-detail information
- **Transform matrices**: Coordinate system transformations
- **Hierarchical structure**: Parent-child relationships for efficient rendering

## 🎨 Styling

The project uses styled-components for:
- Component-scoped styling
- Dynamic theming based on active tools
- Smooth animations and transitions
- Responsive design patterns

## 🚀 Building for Production

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Preview the build**
   ```bash
   npm run preview
   ```

The built files will be in the `dist/` directory, ready for deployment.
