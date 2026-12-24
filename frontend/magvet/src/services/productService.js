import axios from 'axios';
import { getApiUrl } from '../config/api';

const API_URL = getApiUrl('products');

export const getProducts = () => axios.get(API_URL);
export const createProduct = (product) => axios.post(API_URL, product);
