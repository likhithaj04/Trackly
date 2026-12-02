import { createContext, useContext, useReducer, useEffect } from 'react';
import api from '../../utils/api';
import { useAuth } from './AuthContext';

const JobContext = createContext(null);

function jobReducer(state, action) {

  if (action.type === 'SET_JOBS') {
    return {
      ...state,
      jobs: action.payload,
      loading: false
    };
  }

  if (action.type === 'ADD_JOB') {
    return {
      ...state,
      jobs: [...state.jobs, action.payload]
    };
  }

  if (action.type === 'UPDATE_JOB') {
    return {
      ...state,
      jobs: state.jobs.map(job =>
        job._id === action.payload.id
          ? { ...job, ...action.payload.fields }
          : job
      )
    };
  }

  if (action.type === 'DELETE_JOB') {
    return {
      ...state,
      jobs: state.jobs.filter(
        job => job._id !== action.payload
      )
    };
  }

  if (action.type === 'CLEAR_JOBS') {
    return {
      ...state,
      jobs: [],
      loading: false
    };
  }

  if (action.type === 'SET_LOADING') {
    return {
      ...state,
      loading: action.payload
    };
  }

  return state;
}

export function JobProvider({ children }) {

  const [state, dispatch] = useReducer(jobReducer, {
    jobs: [],
    loading: true
  });

  const { user, loading: authLoading } =useAuth()

  useEffect(() => {

    if (authLoading) return;

    if (!user?.isAuthenticated) {
      dispatch({ type: 'CLEAR_JOBS' });
      return;
    }

    const fetchJobs = async () => {
      dispatch({ type: 'SET_LOADING', payload: true });

      try {
        const res = await api.get('job/alljob');

        dispatch({
          type: 'SET_JOBS',
          payload: res.data.data
        });

      } catch (err) {
        console.log(err);
      } finally {
        dispatch({
          type: 'SET_LOADING',
          payload: false
        });
      }
    };

    fetchJobs();

  }, [user, authLoading]);

  return (
    <JobContext.Provider value={{ ...state, dispatch }}>
      {children}
    </JobContext.Provider>
  );
}

export const useJobs = () => useContext(JobContext);