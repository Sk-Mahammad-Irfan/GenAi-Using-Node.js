```javascript
import { circle } from 'math';

function calculateCircleArea(radius) {
  if (radius < 0) {
    return "Radius cannot be negative";
  }
  return Math.PI * radius * radius;
}

// Example usage:
const radius = 5;
const area = calculateCircleArea(radius);
console.log(area);
```