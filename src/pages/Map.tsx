import styled, { keyframes } from 'styled-components';
import { useState, useEffect, useRef } from 'react';
import locationIcon from '/location.svg';
import measureIcon from '/measure.svg';
import overlayIcon from '/overlay.svg';
import flagpinIcon from '/flagpin.svg';
import ThreeScene from '../components/ThreeScene';

// Animations
const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;


const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const pulse = keyframes`
  0%, 100% {
    transform: scale(1);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
`;

// Main Container
const MapContainer = styled.div`
  display: flex;
  height: 100vh;
  width: 100%;
  position: relative;
  overflow: hidden;
`;

// Left Icon Sidebar (Based on Page1.jpg design)
const IconSidebar = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  height: 100vh;
  width: 60px;
  background: #FFFFFF;
  z-index: 1001;
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.5rem 0;
`;

// Menu Icons Container
const MenuIconsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  align-items: center;
  flex: 1;
`;

// Icon Menu Buttons with SVG support
const IconButton = styled.button<{ $isActive: boolean }>`
  width: 40px;
  height: 40px;
  background: ${props => {
  if (props.$isActive) return '#1F4782';
    return 'rgba(255, 255, 255, 0.05)';
  }};
  border: ${props => props.$isActive ? '1px solid #1F4782' : '1px solid rgba(255, 255, 255, 0.1)'};
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  backdrop-filter: blur(10px);

  &:hover {
    background: ${props => props.$isActive ? 
      '#2A5A9E' : 
      'rgba(31, 71, 130, 0.15)'};
    border-color: #1F4782;
    transform: translateX(2px);
  }

  &:active {
    transform: scale(0.95);
  }

  img {
    width: 18px;
    height: 18px;
    filter: ${props => props.$isActive ? 'brightness(0) invert(1)' : 'none'};
    transition: filter 0.3s ease;
  }

  &:hover img {
    filter: brightness(0) invert(1);
  }
`;

// SVG Icon Components
const LocationIcon = styled(IconButton)``;
const MeasurementIcon = styled(IconButton)``;
const OverlayIcon = styled(IconButton)``;

// Main Content Area
const MainContent = styled.div<{ $panelOpen: boolean }>`
  flex: 1;
  display: flex;
  flex-direction: column;
  margin-left: ${props => props.$panelOpen ? '460px' : '60px'}; /* Account for icon sidebar + panel */
  transition: margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
`;


// Map Area
const MapArea = styled.div`
  flex: 1;
  position: relative;
  overflow: hidden;
  background: #ecf0f1;
`;

// Three.js Scene Container
const SceneContainer = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  background: #87CEEB;
`;

// Creative Loader Overlay
const LoaderOverlay = styled.div<{ $isVisible: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  display: ${props => props.$isVisible ? 'flex' : 'none'};
  align-items: center;
  justify-content: center;
  flex-direction: column;
  z-index: 1000;
  animation: ${fadeIn} 0.3s ease;
`;

const LoaderContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 3rem;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
`;

const LoaderSpinner = styled.div`
  width: 80px;
  height: 80px;
  border: 6px solid #ecf0f1;
  border-top: 6px solid #3498db;
  border-radius: 50%;
  animation: ${spin} 1.2s linear infinite;
  margin-bottom: 2rem;
`;

const LoaderText = styled.p`
  color: #2c3e50;
  font-size: 1.3rem;
  margin: 0 0 1rem 0;
  font-weight: 600;
`;

const LoaderSubtext = styled.p`
  color: #7f8c8d;
  font-size: 1rem;
  margin: 0;
  text-align: center;
`;

const LoaderDots = styled.div`
  display: flex;
  gap: 0.8rem;
  margin-top: 2rem;
`;

const LoaderDot = styled.div<{ $delay: number }>`
  width: 16px;
  height: 16px;
  background: linear-gradient(135deg, #3498db, #2980b9);
  border-radius: 50%;
  animation: ${pulse} 1.6s infinite ease-in-out;
  animation-delay: ${props => props.$delay}s;
`;

// Left Menu Panel (White Panel) - Opens from left side
const MenuPanel = styled.div<{ $activeMenu: string | null }>`
  position: fixed;
  top: 0;
  left: ${props => props.$activeMenu ? '60px' : '-400px'};
  width: 400px;
  height: 100vh;
  background: white;
  box-shadow: 6px 0 30px rgba(0, 0, 0, 0.15);
  transition: left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1000;
  overflow-y: auto;
`;

const PanelContent = styled.div`
  padding: 2rem;
`;

const PanelSection = styled.div`
  margin-bottom: 2.5rem;
`;

const SectionTitle = styled.h4`
  color: #34495e;
  margin-bottom: 1.5rem;
  font-size: 1.2rem;
  font-weight: 600;
  border-bottom: 2px solid #3498db;
  padding-bottom: 0.5rem;
`;

const InfoCard = styled.div`
  background: linear-gradient(135deg, #f8f9fa, #ffffff);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  border-left: 5px solid #3498db;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  }

  strong {
    color: #2c3e50;
    font-weight: 600;
  }
`;

// Location Input Card Styles (matching measurement.png layout)
const LocationInputCard = styled.div`
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 8px;
  margin-bottom: 1rem;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
`;

const LocationInputHeader = styled.div`
  background: #f8f9fa;
  padding: 0.8rem 1rem;
  border-bottom: 1px solid #e9ecef;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const LocationPinIcon = styled.img`
  width: 16px;
  height: 16px;
  margin-right: 0.25rem;
`;

const LocationTitle = styled.span`
  font-weight: 600;
  color: #2c3e50;
  font-size: 0.95rem;
`;

const InputGroup = styled.div`
  padding: 1rem;
`;

const InputRow = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 0.8rem;
  gap: 1rem;

  &:last-child {
    margin-bottom: 0;
  }
`;

const InputLabel = styled.label`
  font-weight: 500;
  color: #495057;
  min-width: 40px;
  font-size: 0.9rem;
`;

const CoordinateInput = styled.input`
  flex: 1;
  padding: 0.5rem 0.75rem;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-size: 0.85rem;
  background: #f8f9fa;
  color: #495057;
  
  &:focus {
    outline: none;
    border-color: #1F4782;
    box-shadow: 0 0 0 2px rgba(31, 71, 130, 0.1);
  }

  &:read-only {
    background: #f8f9fa;
    cursor: default;
  }
`;

export default function Map() {
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const handleMenuClick = (menuName: string) => {
    setIsLoading(true);
    
    setActiveMenu(activeMenu === menuName ? null : menuName);
    // Simulate loading with realistic delay
    // setTimeout(() => {
    //   setIsLoading(false);
    //   setActiveMenu(activeMenu === menuName ? null : menuName);
  // }, 2000);
  };

  // Handle click outside to close panel
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        activeMenu &&
        panelRef.current &&
        sidebarRef.current &&
        !panelRef.current.contains(event.target as Node) &&
        !sidebarRef.current.contains(event.target as Node)
      ) {
        setActiveMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeMenu]);

  const renderPanelContent = () => {
    switch (activeMenu) {
      case 'location':
        return (
          <PanelContent>
            <PanelSection>
              <SectionTitle>📍 Current Location</SectionTitle>
              <InfoCard>
                <strong>Coordinates:</strong><br />
                Latitude: 37.7749° N<br />
                Longitude: 122.4194° W<br />
                Altitude: 52m above sea level
              </InfoCard>
              <InfoCard>
                <strong>Address:</strong><br />
                San Francisco, California<br />
                United States of America<br />
                Postal Code: 94102
              </InfoCard>
            </PanelSection>
            <PanelSection>
              <SectionTitle>🎯 Nearby Points of Interest</SectionTitle>
              <InfoCard>
                <strong>Golden Gate Bridge:</strong><br />
                Distance: 8.5 km Northwest<br />
                Travel Time: ~15 minutes by car
              </InfoCard>
              <InfoCard>
                <strong>Fisherman's Wharf:</strong><br />
                Distance: 2.3 km North<br />
                Travel Time: ~8 minutes by car
              </InfoCard>
              <InfoCard>
                <strong>Union Square:</strong><br />
                Distance: 1.2 km Southeast<br />
                Travel Time: ~5 minutes by car
              </InfoCard>
            </PanelSection>
          </PanelContent>
        );
      case 'measurement':
        return (
          <PanelContent>
            <LocationInputCard>
              <LocationInputHeader>
                <LocationPinIcon src={flagpinIcon} alt="Location Pin" />
                <LocationTitle>Location 1</LocationTitle>
              </LocationInputHeader>
              <InputGroup>
                <InputRow>
                  <InputLabel>Lat</InputLabel>
                  <CoordinateInput 
                    type="text" 
                    defaultValue="37.56755685"
                    readOnly
                  />
                </InputRow>
                <InputRow>
                  <InputLabel>Long</InputLabel>
                  <CoordinateInput 
                    type="text" 
                    defaultValue="126.97328373"
                    readOnly
                  />
                </InputRow>
              </InputGroup>
            </LocationInputCard>

            <LocationInputCard>
              <LocationInputHeader>
                <LocationPinIcon src={flagpinIcon} alt="Location Pin" />
                <LocationTitle>Location 2</LocationTitle>
              </LocationInputHeader>
              <InputGroup>
                <InputRow>
                  <InputLabel>Lat</InputLabel>
                  <CoordinateInput 
                    type="text" 
                    defaultValue="37.56722338"
                    readOnly
                  />
                </InputRow>
                <InputRow>
                  <InputLabel>Long</InputLabel>
                  <CoordinateInput 
                    type="text" 
                    defaultValue="126.98351298"
                    readOnly
                  />
                </InputRow>
              </InputGroup>
            </LocationInputCard>

            <LocationInputCard>
              <LocationInputHeader>
                <LocationPinIcon src={flagpinIcon} alt="Location Pin" />
                <LocationTitle>Location 3</LocationTitle>
              </LocationInputHeader>
              <InputGroup>
                <InputRow>
                  <InputLabel>Lat</InputLabel>
                  <CoordinateInput 
                    type="text" 
                    defaultValue="37.56269872"
                    readOnly
                  />
                </InputRow>
                <InputRow>
                  <InputLabel>Long</InputLabel>
                  <CoordinateInput 
                    type="text" 
                    defaultValue="126.97860143"
                    readOnly
                  />
                </InputRow>
              </InputGroup>
            </LocationInputCard>
          </PanelContent>
        );
      case 'overlay':
        return (
          <PanelContent>
            <PanelSection>
              <SectionTitle>🗺️ Map Overlays</SectionTitle>
              <InfoCard>
                <strong>Available Layers:</strong><br />
                🛰️ Satellite Imagery (High Resolution)<br />
                🗺️ Topographic Map with Contours<br />
                🏙️ Street View Integration<br />
                🌊 Weather Overlay (Real-time)<br />
                🚦 Traffic Conditions
              </InfoCard>
              <InfoCard>
                <strong>3D Visualization:</strong><br />
                Building Heights: Enabled<br />
                Terrain Relief: 2.5x Exaggeration<br />
                Shadow Rendering: Real-time
              </InfoCard>
            </PanelSection>
            <PanelSection>
              <SectionTitle>⚙️ Display Settings</SectionTitle>
              <InfoCard>
                <strong>Layer Properties:</strong><br />
                Opacity: 85%<br />
                Blend Mode: Normal<br />
                Contrast: +15%<br />
                Brightness: Standard<br />
                Color Saturation: +10%
              </InfoCard>
              <InfoCard>
                <strong>Performance:</strong><br />
                Rendering Quality: High<br />
                Refresh Rate: 30 FPS<br />
                Cache Status: Optimized<br />
                Data Usage: 2.3 MB/min
              </InfoCard>
            </PanelSection>
          </PanelContent>
        );
      default:
        return null;
    }
  };

  return (
    <MapContainer>
      {/* Left Icon Sidebar - Based on Page1.jpg design */}
      <IconSidebar ref={sidebarRef}>
        <MenuIconsContainer>
          {/* Main Menu Icons */}
          <LocationIcon
            $isActive={activeMenu === 'location'}
            onClick={() => handleMenuClick('location')}
            title="Location"
          >
            <img src={locationIcon} alt="Location" />
          </LocationIcon>
          
          <MeasurementIcon
            $isActive={activeMenu === 'measurement'}
            onClick={() => handleMenuClick('measurement')}
            title="Measurement"
          >
            <img src={measureIcon} alt="Measurement" />
          </MeasurementIcon>
          
          <OverlayIcon
            $isActive={activeMenu === 'overlay'}
            onClick={() => handleMenuClick('overlay')}
            title="Overlay"
          >
            <img src={overlayIcon} alt="Overlay" />
          </OverlayIcon>

        </MenuIconsContainer>
        
      </IconSidebar>

      {/* Main Content */}
      <MainContent $panelOpen={!!activeMenu}>

        {/* Map Area */}
        <MapArea>
          <SceneContainer>
            <ThreeScene activeMenu={activeMenu} />
          </SceneContainer>
          
          {/* Creative Loader Overlay */}
          <LoaderOverlay $isVisible={isLoading}>
            <LoaderContainer>
              <LoaderSpinner />
              <LoaderText>Loading 3D scene...</LoaderText>
              <LoaderSubtext>
                {activeMenu === 'location' && 'Positioning location markers'}
                {activeMenu === 'measurement' && 'Calculating 3D measurements'}
                {activeMenu === 'overlay' && 'Loading 3D mesh data'}
              </LoaderSubtext>
              <LoaderDots>
                <LoaderDot $delay={0} />
                <LoaderDot $delay={0.3} />
                <LoaderDot $delay={0.6} />
              </LoaderDots>
            </LoaderContainer>
          </LoaderOverlay>
        </MapArea>

      </MainContent>

      {/* Left Menu Panel */}
      <MenuPanel $activeMenu={activeMenu} ref={panelRef}>
        {activeMenu && renderPanelContent()}
      </MenuPanel>
    </MapContainer>
  );
}
