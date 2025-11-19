// // src/components/dashboard/project-badge.tsx
// import { Badge } from "@/components/ui/badge";

// export function ProjectBadge({ status }: { status: string }) {
//   const statusConfig = {
//     'Completed': { variant: 'default', className: 'bg-green-100 text-green-800' },
//     'Cancelled': { variant: 'destructive', className: 'bg-red-100 text-red-800' },
//     'Active': { variant: 'default', className: 'bg-blue-100 text-blue-800' },
//     'InProgress': { variant: 'default', className: 'bg-blue-100 text-blue-800' },
//     'Pending': { variant: 'secondary', className: '' },
//     'UnderReview': { variant: 'secondary', className: '' },
//     'Draft': { variant: 'outline', className: '' },
//     'default': { variant: 'outline', className: '' }
//   };
  
//   const { variant, className } = statusConfig[status] || statusConfig['default'];
  
//   return (
//     <Badge variant={variant} className={`${className} hover:bg-opacity-80 transition-colors`}>
//       {getStatusText(status)}
//     </Badge>
//   );
// }

// function getStatusText(status: string): string {
//   const map: Record<string, string> = {
//     'Active': 'نشط',
//     'InProgress': 'قيد التنفيذ',
//     'Pending': 'في الانتظار',
//     'UnderReview': 'قيد المراجعة',
//     'Completed': 'مكتمل',
//     'Cancelled': 'ملغى',
//     'Draft': 'مسودة'
//   };
//   return map[status] || status;
// }