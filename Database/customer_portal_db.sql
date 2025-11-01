-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th10 01, 2025 lúc 04:12 AM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `customer_portal_db`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `customers`
--

CREATE TABLE `customers` (
  `id` int(11) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `balance` decimal(12,2) DEFAULT 0.00,
  `role` enum('CUSTOMER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `customers`
--

INSERT INTO `customers` (`id`, `email`, `password_hash`, `full_name`, `phone`, `address`, `city`, `balance`, `role`, `created_at`, `updated_at`) VALUES
(2, 'admin@portal.com', '$2a$10$ntiDiS6Cd1QVkkqgHhmP3.9O1o7Y.yHRXk4yKbEq915GZcBnQWu7i', 'System Admin', '0912345678', NULL, NULL, 0.00, 'ADMIN', '2025-10-23 10:51:10', NULL),
(3, 'customer1@test.com', '$2a$10$ProEtBB1Bm4KG74grwK/JO4ZQZ8L0i7yckGdgZiqlzqW3KydZipQ6', 'John Smith', '0901234567', NULL, NULL, 0.00, 'CUSTOMER', '2025-10-29 08:52:08', NULL),
(4, 'customer2@test.com', '$2a$10$ProEtBB1Bm4KG74grwK/JO4ZQZ8L0i7yckGdgZiqlzqW3KydZipQ6', 'Jane Doe', '0902345678', NULL, NULL, 0.00, 'CUSTOMER', '2025-10-29 08:52:08', NULL),
(6, 'thaioanh@gmail.com', '$2a$10$.qiZLijFdRcq3RNGkjKW.uJbaX21hsJJ29ClSlfsXGobVF6lcnwp.', 'Nguyễn Cao Cẩm Hương', '0385180172', '123, le loi, hoang nam', 'tphcm', 0.00, 'CUSTOMER', '2025-10-29 09:17:08', '2025-10-30 10:18:34'),
(7, 'minhduc@gmail.com', '$2a$10$t13pa2iVJ4oKXyH.Of7m2e6zSLSM5z0q8N.Bm1MlwW70YxtQ470NC', 'Nguyễn Minh Đức', '1234567890', '123. le loi ', 'tphcm', 0.00, 'CUSTOMER', '2025-10-30 09:28:26', '2025-10-30 10:43:04');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `orders`
--

CREATE TABLE `orders` (
  `id` int(11) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `order_date` datetime NOT NULL DEFAULT current_timestamp(),
  `total` decimal(12,2) NOT NULL CHECK (`total` >= 0),
  `status` enum('PENDING','PROCESSING','SHIPPED','DELIVERED','CANCELLED') DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `orders`
--

INSERT INTO `orders` (`id`, `customer_id`, `order_date`, `total`, `status`) VALUES
(7, 2, '2025-10-28 08:52:08', 299.99, 'PROCESSING'),
(8, 3, '2025-10-26 08:52:08', 499.50, 'SHIPPED'),
(9, 2, '2025-10-22 08:52:08', 120000.00, 'DELIVERED'),
(10, 6, '2025-10-29 09:18:00', 241226.16, 'PROCESSING'),
(12, 7, '2025-10-30 10:45:17', 5400000.00, 'PROCESSING');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `order_items`
--

CREATE TABLE `order_items` (
  `id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `product_name` varchar(255) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `unit_price` decimal(10,2) NOT NULL,
  `subtotal` decimal(10,2) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Đang đổ dữ liệu cho bảng `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `product_name`, `quantity`, `unit_price`, `subtotal`, `created_at`) VALUES
(10, 10, 'banh cua dong', 2, 12000.00, 24000.00, '2025-10-29 09:18:38'),
(11, 10, 'banh cua dong', 4, 12000.02, 48000.08, '2025-10-29 09:18:49'),
(12, 10, 'banh cua dong', 4, 12000.02, 48000.08, '2025-10-29 09:18:56'),
(13, 10, 'hehe ', 1, 1200.00, 1200.00, '2025-10-29 09:19:26'),
(14, 10, 'd', 1, 13.00, 13.00, '2025-10-29 09:19:39'),
(15, 10, 'd', 1, 13.00, 13.00, '2025-10-29 09:20:32'),
(16, 10, 'hehe ', 1, 120000.00, 120000.00, '2025-10-29 09:23:23'),
(18, 9, 'banh cua dong', 1, 120000.00, 120000.00, '2025-10-29 09:36:46'),
(21, 12, 'Bánh tráng ', 45, 120000.00, 5400000.00, '2025-10-30 10:45:33');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_email` (`email`),
  ADD KEY `idx_customers_phone` (`phone`),
  ADD KEY `idx_customers_role` (`role`);

--
-- Chỉ mục cho bảng `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_customer_id` (`customer_id`),
  ADD KEY `idx_order_date` (`order_date`),
  ADD KEY `idx_status` (`status`),
  ADD KEY `idx_orders_customer_date` (`customer_id`,`order_date`);

--
-- Chỉ mục cho bảng `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_order_id` (`order_id`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `customers`
--
ALTER TABLE `customers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT cho bảng `orders`
--
ALTER TABLE `orders`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT cho bảng `order_items`
--
ALTER TABLE `order_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
