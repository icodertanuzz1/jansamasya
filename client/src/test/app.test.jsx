import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { NotificationProvider } from '../context/NotificationContext';
import LocationSelector from '../components/LocationSelector';
import Navbar from '../components/Navbar';
import { StatusBadge, ConfidenceBadge } from '../components/StatusBadge';
import api from '../services/api';

vi.mock('../services/api', () => {
  const mockApi = {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
    interceptors: { request: { use: vi.fn() } }
  };
  return {
    default: mockApi,
    getApiErrorMessage: (e) => e?.message || 'Error'
  };
});

describe('JanSamasya Frontend Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockImplementation((url) => {
      if (url.includes('/locations/states')) {
        return Promise.resolve({
          data: { data: [{ _id: 'st-09', lgdCode: '09', nameEn: 'Uttar Pradesh', nameHi: 'उत्तर प्रदेश' }] }
        });
      }
      if (url.includes('/locations/districts')) {
        return Promise.resolve({
          data: { data: [{ _id: 'dt-169', lgdCode: '169', nameEn: 'Meerut', nameHi: 'मेरठ' }] }
        });
      }
      if (url.includes('/locations/urban-local-bodies')) {
        return Promise.resolve({
          data: { data: [{ _id: 'ulb-1', lgdCode: 'ULB-249501', nameEn: 'Nagar Nigam Meerut', ulbType: 'MUNICIPAL_CORPORATION' }] }
        });
      }
      if (url.includes('/locations/blocks')) {
        return Promise.resolve({
          data: { data: [{ _id: 'blk-1', lgdCode: 'BLK-01', nameEn: 'Daurala' }] }
        });
      }
      return Promise.resolve({ data: { data: [] } });
    });
  });

  it('renders StatusBadge and ConfidenceBadge', () => {
    render(
      <div>
        <StatusBadge status="Department Verification Required" />
        <ConfidenceBadge level="HIGH" />
      </div>
    );
    expect(screen.getByText('Department Verification Required')).toBeInTheDocument();
    expect(screen.getByText('Routing: HIGH')).toBeInTheDocument();
  });

  it('LocationSelector switches dynamically between Urban and Rural hierarchies', async () => {
    let current = { areaType: 'URBAN', state: 'st-09', district: 'dt-169' };
    const handleChange = vi.fn((next) => {
      current = next;
    });

    const { rerender } = render(
      <MemoryRouter>
        <AuthProvider>
          <LocationSelector value={current} onChange={handleChange} />
        </AuthProvider>
      </MemoryRouter>
    );

    await waitFor(() => expect(api.get).toHaveBeenCalledWith('/locations/states'));
    expect(screen.getByText(/Urban Local Body/i)).toBeInTheDocument();

    fireEvent.click(screen.getByText(/Rural \(Panchayati Raj\)/i));
    expect(handleChange).toHaveBeenCalledWith(expect.objectContaining({ areaType: 'RURAL' }));

    rerender(
      <MemoryRouter>
        <AuthProvider>
          <LocationSelector value={{ areaType: 'RURAL', state: 'st-09', district: 'dt-169' }} onChange={handleChange} />
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('Gram Panchayat')).toBeInTheDocument();
    expect(screen.getByText('Development Block')).toBeInTheDocument();
  });

  it('Navbar toggles between English and Hindi', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <NotificationProvider>
            <Navbar />
          </NotificationProvider>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(screen.getByText('JanSamasya')).toBeInTheDocument();
    fireEvent.click(screen.getByTitle('Switch English / Hindi'));
    expect(screen.getByText('जनसमस्या')).toBeInTheDocument();
  });
});
