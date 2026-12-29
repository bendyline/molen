// Monument Valley. Authored local relief in metres, +X east, +Z south.
import { rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const site = {
  "id": "monument_valley",
  "title": "Monument Valley",
  "anchor": [
    -110.083,
    36.985
  ],
  "heading": 0,
  "elevation": 1570,
  "description": "West Mitten, East Mitten and Merrick Butte on the desert floor. Each has a spreading talus apron, a banded sheer central shaft and a lighter weathering cap. The thumbs face one another.",
  "estimates": [
    "Anchor chosen between the three buttes. Top widths and axes fitted to high DEM cells near the published summits. Thumb outlines and stepped joints are interpreted.",
    "Ground clipped locally to substitute profile geometry for the coarse DEM cliffs. Colour and stratal spacing are estimates."
  ],
  "terrain": "Replace the 4000 × 2200 m patch including the three host DEM peaks. Merge to existing perimeter elevations and preserve the 1570 m valley floor at centre.",
  "sources": [
    {
      "url": "https://qualla.com/monument-valley/",
      "license": "CC BY-SA 4.0",
      "facts": "Navajo Tribal Park group of tall sandstone buttes, broadly a thousand feet above the desert floor.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/West_and_East_Mitten_Buttes",
      "license": "CC BY-SA 4.0",
      "facts": "West summit near 36.990835 N 110.096237 W at 1882 m, east near 36.988335 N 110.069847 W at 1898 m. Inward-facing thumbs viewed from south.",
      "date": "2026-12-27"
    },
    {
      "url": "https://en.wikipedia.org/wiki/Merrick_Butte",
      "license": "CC BY-SA 4.0",
      "facts": "Southern summit near 36.980557 N 110.085959 W at 1892 m.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/1590/3188.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 4000 by 2200 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/1591/3188.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 4000 by 2200 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/1590/3189.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 4000 by 2200 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    },
    {
      "url": "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/13/1591/3189.png",
      "license": "Mapzen Terrain Tiles. US 3DEP, SRTM and GMTED2010 courtesy of USGS, public domain. ETOPO1 courtesy of NOAA. European terrain produced using Copernicus data and information funded by the EU (EU-DEM layers). UK terrain © Environment Agency copyright and/or database right 2015, Open Government Licence. Canadian terrain under Open Government Licence – Canada. (https://github.com/tilezen/joerd/blob/master/docs/attribution.md)",
      "facts": "Elevation controls. Nearest Terrarium pixels rounded to metres on a 55 by 55 lattice over 4000 by 2200 m centred at the model anchor, north up.",
      "date": "2026-12-27"
    }
  ]
};
export const surfaces = {
  "rock": {
    "slot": "wall",
    "graph": "stone_sandstone_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "cap": {
    "slot": "roof",
    "graph": "stone_limestone_raw",
    "roughness": 0.96,
    "metallic": 0
  },
  "desert": {
    "slot": "trim",
    "graph": "concrete_plain",
    "roughness": 0.96,
    "metallic": 0
  }
};

const width = 4000, depth = 2200;
const samples = [
  '1612 1611 1610 1608 1609 1608 1603 1598 1598 1596 1595 1594 1592 1588 1586 1587 1586 1585 1586 1586 1584 1583 1582 1582 1582 1580 1579 1577 1576 1575 1573 1573 1574 1575 1576 1578 1582 1579 1580 1580 1576 1573 1574 1573 1571 1570 1568 1565 1562 1562 1562 1557 1551 1549 1549',
  '1611 1610 1610 1609 1606 1604 1602 1600 1598 1597 1597 1596 1593 1589 1586 1585 1585 1584 1585 1585 1583 1582 1581 1581 1580 1579 1578 1578 1577 1575 1573 1572 1574 1573 1574 1575 1577 1577 1577 1579 1577 1575 1576 1574 1572 1573 1570 1566 1562 1561 1560 1556 1550 1549 1549',
  '1614 1611 1611 1609 1606 1602 1600 1598 1597 1598 1599 1598 1596 1592 1586 1585 1585 1584 1583 1584 1583 1581 1580 1580 1579 1578 1578 1577 1576 1575 1574 1572 1573 1572 1573 1573 1575 1574 1575 1579 1579 1579 1578 1575 1574 1574 1573 1566 1562 1561 1559 1557 1553 1551 1562',
  '1619 1613 1612 1610 1605 1601 1598 1598 1597 1599 1599 1599 1598 1594 1589 1586 1585 1584 1583 1583 1581 1580 1580 1579 1578 1578 1578 1577 1576 1575 1574 1571 1572 1572 1571 1572 1573 1574 1574 1580 1580 1581 1581 1578 1576 1575 1574 1567 1562 1560 1560 1558 1556 1555 1561',
  '1622 1615 1610 1608 1606 1601 1598 1598 1597 1603 1602 1605 1600 1596 1593 1590 1587 1585 1582 1581 1580 1579 1578 1577 1577 1577 1577 1577 1576 1575 1573 1571 1571 1570 1570 1572 1573 1573 1576 1581 1583 1584 1584 1583 1579 1574 1572 1567 1563 1561 1561 1560 1560 1560 1561',
  '1620 1615 1611 1609 1606 1603 1602 1601 1600 1611 1608 1611 1608 1601 1597 1593 1589 1585 1582 1580 1578 1577 1576 1576 1576 1577 1577 1576 1576 1575 1573 1570 1570 1569 1569 1571 1571 1573 1577 1582 1585 1586 1586 1586 1582 1574 1572 1568 1564 1563 1563 1561 1561 1560 1562',
  '1621 1615 1611 1609 1606 1604 1605 1604 1604 1613 1613 1614 1612 1606 1597 1596 1593 1586 1583 1581 1577 1575 1575 1575 1576 1576 1576 1576 1575 1574 1573 1569 1568 1568 1568 1570 1571 1573 1578 1583 1585 1587 1587 1587 1583 1576 1572 1569 1567 1564 1562 1560 1559 1558 1562',
  '1620 1617 1611 1609 1607 1608 1609 1610 1610 1622 1628 1625 1618 1610 1605 1599 1597 1589 1585 1582 1577 1574 1574 1574 1575 1575 1575 1575 1575 1574 1572 1569 1566 1566 1568 1570 1571 1574 1581 1585 1588 1592 1594 1589 1584 1574 1574 1572 1570 1563 1561 1559 1556 1554 1558',
  '1622 1618 1613 1610 1609 1611 1614 1610 1611 1621 1643 1639 1630 1619 1614 1607 1597 1592 1586 1582 1577 1574 1573 1573 1574 1574 1574 1574 1574 1573 1571 1568 1564 1565 1568 1572 1572 1573 1585 1587 1590 1596 1598 1587 1583 1579 1577 1574 1573 1565 1562 1557 1553 1550 1556',
  '1622 1620 1613 1610 1610 1614 1620 1612 1614 1624 1657 1653 1646 1632 1622 1611 1599 1593 1587 1582 1578 1575 1573 1572 1573 1573 1574 1573 1574 1572 1570 1567 1563 1563 1568 1573 1576 1578 1587 1590 1594 1598 1601 1590 1585 1583 1580 1577 1575 1574 1562 1556 1552 1549 1556',
  '1623 1622 1615 1614 1613 1616 1623 1618 1620 1640 1671 1680 1666 1655 1636 1610 1604 1595 1588 1583 1578 1575 1573 1572 1572 1572 1572 1572 1572 1571 1568 1565 1562 1563 1570 1573 1581 1587 1591 1598 1598 1603 1605 1596 1597 1596 1584 1582 1579 1571 1560 1555 1549 1549 1550',
  '1621 1620 1617 1621 1614 1615 1619 1622 1628 1660 1689 1736 1694 1672 1649 1618 1607 1599 1586 1584 1579 1576 1574 1573 1571 1570 1570 1570 1570 1570 1567 1564 1562 1565 1573 1575 1583 1588 1597 1600 1608 1608 1608 1607 1616 1617 1603 1588 1582 1573 1560 1557 1551 1549 1548',
  '1623 1621 1617 1620 1613 1613 1617 1623 1628 1660 1691 1851 1730 1683 1656 1622 1602 1597 1588 1584 1579 1576 1574 1573 1571 1570 1569 1570 1569 1568 1566 1564 1561 1565 1574 1577 1586 1587 1598 1602 1612 1608 1610 1620 1632 1628 1621 1596 1582 1575 1562 1560 1550 1548 1547',
  '1623 1622 1617 1615 1610 1610 1610 1619 1624 1645 1676 1728 1881 1710 1669 1635 1605 1597 1586 1583 1578 1576 1575 1574 1572 1570 1568 1568 1568 1567 1565 1563 1561 1563 1572 1575 1585 1587 1598 1603 1610 1619 1623 1643 1669 1663 1639 1603 1582 1571 1565 1561 1551 1548 1546',
  '1622 1620 1616 1613 1610 1608 1611 1613 1617 1629 1659 1681 1737 1771 1676 1633 1610 1597 1587 1583 1577 1575 1574 1574 1572 1570 1568 1567 1566 1565 1564 1563 1561 1561 1572 1575 1581 1585 1599 1599 1605 1609 1635 1666 1691 1691 1647 1609 1585 1569 1564 1562 1553 1549 1547',
  '1622 1619 1615 1612 1610 1607 1609 1609 1611 1622 1647 1664 1690 1805 1680 1633 1598 1594 1586 1582 1575 1574 1573 1574 1572 1570 1567 1566 1565 1563 1563 1563 1561 1561 1567 1571 1575 1587 1596 1596 1604 1613 1643 1677 1710 1700 1651 1613 1587 1567 1564 1561 1556 1550 1549',
  '1622 1619 1613 1612 1609 1605 1605 1606 1609 1616 1632 1649 1672 1684 1668 1633 1595 1588 1586 1581 1574 1573 1572 1572 1571 1569 1566 1565 1563 1562 1562 1562 1562 1560 1561 1574 1576 1586 1586 1597 1605 1626 1655 1687 1776 1729 1657 1614 1583 1562 1562 1558 1558 1552 1549',
  '1622 1618 1610 1610 1608 1604 1598 1602 1605 1609 1622 1637 1652 1663 1647 1621 1592 1586 1585 1580 1574 1574 1572 1571 1570 1568 1565 1564 1563 1561 1561 1561 1561 1559 1563 1566 1576 1587 1586 1594 1599 1623 1667 1723 1901 1722 1651 1607 1580 1560 1561 1557 1549 1551 1549',
  '1621 1617 1612 1611 1609 1604 1598 1598 1600 1608 1609 1622 1634 1641 1624 1597 1587 1585 1583 1580 1576 1575 1573 1571 1570 1568 1565 1563 1563 1562 1560 1560 1560 1558 1562 1568 1574 1585 1583 1587 1603 1634 1678 1830 1848 1698 1645 1605 1584 1560 1560 1556 1550 1549 1549',
  '1623 1616 1613 1611 1610 1607 1599 1597 1598 1604 1608 1614 1622 1626 1604 1595 1586 1585 1584 1579 1577 1574 1574 1571 1569 1567 1565 1562 1562 1562 1560 1559 1559 1558 1560 1566 1574 1578 1580 1584 1603 1636 1683 1854 1709 1663 1630 1599 1578 1560 1557 1554 1550 1549 1549',
  '1610 1611 1612 1610 1610 1610 1602 1597 1597 1600 1603 1603 1610 1615 1610 1593 1586 1586 1585 1579 1576 1574 1573 1571 1569 1567 1564 1563 1562 1561 1560 1559 1558 1557 1561 1561 1574 1571 1575 1578 1594 1625 1669 1687 1676 1640 1610 1591 1569 1557 1554 1552 1550 1549 1549',
  '1611 1609 1609 1608 1608 1609 1612 1604 1598 1598 1600 1598 1599 1598 1597 1590 1587 1586 1583 1578 1574 1574 1572 1570 1569 1567 1565 1564 1562 1560 1560 1558 1557 1556 1558 1561 1563 1574 1570 1570 1589 1609 1643 1658 1646 1620 1591 1576 1561 1552 1551 1550 1550 1548 1548',
  '1610 1609 1608 1606 1606 1607 1611 1604 1597 1598 1599 1598 1598 1598 1595 1587 1586 1586 1581 1577 1574 1573 1571 1570 1569 1567 1566 1564 1562 1560 1559 1558 1557 1556 1557 1560 1561 1574 1569 1563 1582 1602 1625 1638 1629 1609 1587 1565 1564 1550 1550 1550 1548 1548 1547',
  '1610 1610 1609 1606 1603 1603 1606 1603 1597 1595 1595 1597 1595 1596 1592 1586 1584 1581 1577 1575 1574 1572 1571 1571 1570 1569 1567 1565 1562 1561 1559 1558 1556 1556 1556 1558 1562 1572 1562 1560 1572 1592 1603 1610 1604 1593 1574 1561 1562 1549 1549 1548 1547 1546 1545',
  '1618 1610 1609 1609 1603 1598 1600 1598 1596 1592 1590 1592 1591 1590 1588 1587 1584 1580 1574 1574 1573 1573 1573 1571 1573 1571 1568 1565 1563 1561 1559 1557 1556 1555 1555 1557 1561 1572 1561 1559 1563 1572 1582 1587 1584 1574 1566 1559 1558 1552 1549 1547 1546 1544 1543',
  '1618 1610 1609 1610 1608 1599 1598 1596 1595 1591 1587 1589 1588 1588 1587 1586 1584 1579 1575 1575 1575 1574 1573 1573 1574 1571 1569 1566 1564 1561 1559 1557 1556 1555 1555 1556 1560 1565 1560 1558 1561 1566 1569 1577 1577 1567 1562 1559 1555 1549 1548 1547 1545 1542 1541',
  '1611 1610 1610 1614 1612 1597 1596 1596 1597 1592 1587 1586 1588 1585 1585 1585 1582 1579 1577 1578 1578 1577 1575 1575 1575 1572 1571 1568 1565 1561 1559 1558 1556 1554 1554 1554 1561 1561 1559 1557 1559 1560 1560 1563 1565 1563 1559 1556 1552 1551 1549 1546 1544 1540 1539',
  '1618 1620 1622 1623 1618 1611 1596 1599 1600 1595 1592 1587 1586 1585 1584 1584 1582 1580 1579 1581 1582 1584 1581 1579 1578 1575 1573 1570 1566 1563 1560 1558 1556 1554 1553 1553 1556 1558 1556 1555 1556 1557 1558 1559 1560 1561 1558 1554 1550 1550 1549 1546 1542 1539 1537',
  '1623 1624 1624 1624 1620 1612 1599 1603 1603 1598 1596 1589 1585 1585 1585 1584 1583 1581 1580 1583 1584 1587 1584 1583 1583 1577 1575 1571 1567 1563 1561 1558 1556 1554 1552 1551 1554 1555 1554 1554 1554 1555 1556 1557 1558 1562 1559 1554 1551 1549 1548 1546 1542 1539 1537',
  '1626 1626 1624 1624 1619 1613 1611 1609 1610 1605 1599 1596 1588 1587 1586 1586 1585 1582 1583 1585 1587 1588 1587 1587 1586 1582 1577 1573 1569 1564 1561 1559 1557 1554 1552 1550 1551 1552 1552 1552 1552 1553 1553 1554 1555 1558 1557 1552 1552 1550 1548 1545 1542 1539 1537',
  '1626 1624 1623 1621 1616 1611 1610 1610 1609 1606 1601 1599 1592 1589 1588 1587 1585 1583 1585 1588 1595 1595 1595 1593 1590 1586 1579 1574 1570 1563 1562 1560 1557 1555 1553 1551 1550 1549 1550 1550 1550 1551 1551 1551 1552 1553 1553 1550 1551 1550 1548 1544 1541 1538 1537',
  '1623 1623 1622 1621 1611 1610 1610 1609 1608 1605 1601 1597 1593 1590 1588 1586 1584 1584 1586 1591 1599 1598 1599 1596 1590 1586 1579 1573 1571 1563 1563 1560 1558 1556 1553 1551 1549 1549 1549 1549 1549 1550 1550 1550 1550 1552 1551 1549 1550 1549 1548 1544 1541 1538 1537',
  '1622 1622 1622 1623 1622 1614 1611 1609 1607 1602 1600 1597 1595 1593 1589 1586 1585 1586 1588 1594 1601 1604 1603 1601 1586 1583 1575 1573 1571 1567 1564 1561 1560 1557 1553 1552 1549 1548 1548 1548 1548 1549 1549 1549 1549 1551 1549 1549 1549 1548 1547 1544 1541 1539 1537',
  '1631 1628 1624 1623 1620 1617 1612 1610 1608 1601 1598 1599 1597 1596 1592 1588 1587 1586 1591 1597 1604 1609 1609 1604 1596 1585 1574 1573 1574 1571 1566 1563 1562 1558 1554 1552 1550 1548 1547 1548 1547 1547 1548 1548 1549 1550 1548 1547 1548 1547 1546 1543 1541 1539 1537',
  '1637 1630 1623 1621 1619 1616 1613 1611 1610 1604 1600 1600 1598 1597 1594 1590 1589 1589 1593 1601 1607 1614 1615 1608 1605 1601 1580 1576 1573 1573 1567 1563 1561 1558 1554 1552 1550 1548 1547 1547 1547 1547 1547 1548 1549 1549 1548 1547 1547 1546 1545 1543 1541 1539 1538',
  '1635 1622 1619 1617 1615 1614 1612 1612 1611 1606 1604 1602 1601 1599 1597 1594 1594 1593 1596 1600 1609 1621 1632 1633 1635 1620 1594 1585 1577 1573 1569 1564 1561 1558 1556 1553 1551 1549 1547 1546 1546 1546 1546 1548 1549 1548 1547 1546 1546 1545 1544 1542 1541 1540 1539',
  '1626 1621 1616 1611 1611 1611 1609 1610 1611 1609 1606 1603 1601 1600 1597 1597 1599 1597 1599 1610 1621 1633 1655 1659 1654 1642 1614 1584 1579 1575 1571 1565 1561 1558 1556 1554 1551 1549 1548 1547 1546 1546 1545 1546 1548 1547 1547 1545 1545 1544 1542 1541 1540 1539 1539',
  '1622 1620 1614 1610 1609 1609 1607 1609 1611 1609 1605 1603 1601 1599 1598 1598 1600 1598 1598 1614 1631 1648 1668 1676 1671 1658 1622 1588 1582 1577 1571 1566 1562 1559 1557 1554 1552 1550 1548 1547 1546 1546 1545 1545 1547 1547 1546 1545 1544 1543 1542 1541 1540 1539 1538',
  '1621 1620 1616 1610 1608 1607 1603 1603 1606 1605 1604 1602 1601 1599 1598 1598 1600 1601 1600 1622 1646 1665 1685 1694 1861 1675 1635 1599 1588 1577 1572 1567 1562 1560 1557 1555 1552 1549 1548 1547 1546 1545 1545 1544 1545 1545 1545 1544 1543 1542 1541 1540 1539 1538 1537',
  '1623 1624 1623 1613 1610 1608 1601 1599 1600 1599 1601 1601 1600 1599 1598 1598 1600 1602 1607 1630 1671 1804 1807 1852 1887 1708 1639 1609 1585 1578 1574 1569 1564 1561 1558 1556 1552 1550 1549 1548 1546 1546 1545 1543 1543 1544 1543 1543 1542 1541 1540 1539 1538 1537 1536',
  '1628 1626 1624 1620 1612 1610 1602 1598 1598 1597 1600 1600 1599 1599 1598 1597 1600 1601 1603 1626 1670 1802 1864 1878 1889 1742 1649 1608 1589 1582 1575 1570 1565 1561 1558 1556 1553 1551 1549 1548 1547 1546 1544 1543 1542 1543 1542 1542 1541 1540 1540 1539 1538 1537 1535',
  '1635 1627 1623 1619 1613 1611 1604 1600 1598 1597 1598 1599 1597 1597 1597 1596 1599 1599 1603 1618 1647 1679 1866 1883 1886 1776 1658 1614 1595 1586 1577 1571 1566 1562 1559 1557 1553 1551 1549 1548 1547 1546 1544 1542 1541 1542 1541 1541 1540 1539 1539 1538 1537 1536 1535',
  '1627 1623 1619 1614 1610 1610 1605 1601 1599 1597 1596 1597 1595 1594 1594 1595 1598 1597 1599 1612 1637 1668 1763 1857 1886 1821 1665 1617 1587 1586 1577 1571 1566 1563 1560 1557 1553 1551 1549 1548 1547 1545 1544 1542 1541 1540 1540 1540 1539 1538 1537 1537 1536 1535 1534',
  '1623 1619 1612 1611 1609 1608 1605 1601 1599 1598 1595 1595 1593 1591 1592 1594 1596 1596 1600 1611 1632 1655 1674 1760 1874 1838 1665 1619 1584 1584 1576 1571 1567 1563 1561 1558 1553 1551 1550 1548 1547 1546 1543 1542 1540 1539 1539 1539 1539 1538 1537 1537 1536 1535 1534',
  '1621 1617 1611 1609 1608 1608 1605 1600 1599 1598 1596 1593 1590 1586 1589 1591 1592 1595 1598 1597 1616 1630 1652 1680 1729 1745 1665 1618 1581 1577 1575 1571 1566 1563 1560 1557 1553 1551 1549 1548 1546 1545 1544 1542 1540 1539 1538 1538 1537 1537 1536 1536 1535 1534 1533',
  '1620 1618 1615 1612 1610 1609 1607 1600 1598 1598 1598 1594 1589 1586 1587 1588 1590 1592 1595 1600 1598 1609 1631 1646 1654 1661 1640 1606 1576 1573 1573 1570 1565 1562 1559 1557 1553 1551 1549 1548 1546 1545 1544 1543 1539 1537 1537 1537 1537 1537 1536 1535 1535 1534 1533',
  '1621 1620 1619 1615 1612 1610 1608 1600 1598 1597 1598 1594 1589 1585 1586 1586 1588 1588 1592 1597 1597 1609 1619 1629 1629 1636 1621 1594 1573 1572 1572 1568 1565 1562 1559 1556 1553 1550 1549 1547 1546 1545 1546 1544 1539 1537 1537 1536 1536 1536 1535 1535 1534 1533 1532',
  '1623 1624 1624 1622 1615 1610 1609 1604 1598 1597 1596 1594 1589 1586 1585 1586 1586 1586 1587 1590 1596 1600 1608 1611 1608 1608 1608 1575 1572 1570 1567 1566 1564 1562 1559 1556 1553 1550 1549 1547 1546 1546 1549 1544 1539 1538 1537 1536 1535 1535 1535 1534 1533 1533 1532',
  '1630 1629 1626 1622 1618 1612 1612 1609 1601 1598 1596 1594 1590 1586 1586 1585 1585 1585 1586 1588 1590 1599 1596 1599 1586 1585 1576 1573 1570 1569 1564 1562 1562 1561 1559 1555 1552 1549 1548 1547 1546 1545 1546 1544 1539 1538 1537 1536 1535 1535 1534 1533 1533 1532 1531',
  '1635 1632 1628 1624 1621 1615 1612 1610 1602 1600 1597 1595 1590 1588 1586 1584 1584 1585 1585 1587 1587 1594 1587 1593 1587 1576 1573 1572 1570 1568 1564 1561 1561 1560 1558 1555 1551 1549 1548 1547 1545 1545 1544 1543 1539 1538 1536 1536 1535 1534 1533 1533 1532 1532 1531',
  '1637 1635 1631 1624 1623 1616 1611 1608 1602 1600 1599 1597 1591 1588 1587 1584 1582 1582 1583 1585 1587 1588 1585 1586 1586 1577 1573 1571 1570 1567 1564 1562 1560 1559 1557 1554 1551 1549 1548 1547 1545 1544 1543 1542 1539 1538 1537 1536 1535 1534 1533 1533 1532 1532 1530',
  '1640 1635 1633 1625 1622 1616 1610 1607 1600 1598 1597 1597 1591 1588 1587 1586 1581 1580 1581 1582 1585 1586 1586 1583 1583 1578 1573 1574 1570 1566 1564 1563 1561 1559 1556 1554 1551 1549 1548 1546 1545 1544 1542 1541 1539 1538 1537 1536 1535 1534 1533 1533 1533 1531 1530',
  '1643 1637 1634 1625 1621 1616 1610 1609 1599 1598 1597 1595 1591 1588 1586 1586 1581 1578 1579 1580 1583 1584 1583 1580 1579 1577 1575 1573 1570 1566 1565 1563 1562 1559 1556 1553 1551 1549 1548 1546 1545 1544 1542 1541 1539 1538 1537 1536 1535 1534 1533 1533 1533 1531 1530',
  '1646 1640 1634 1627 1623 1617 1611 1609 1601 1598 1596 1594 1589 1586 1586 1584 1581 1576 1576 1577 1578 1578 1577 1576 1574 1576 1573 1572 1569 1566 1564 1563 1561 1559 1555 1553 1550 1549 1548 1546 1545 1544 1542 1541 1539 1538 1537 1536 1536 1535 1534 1534 1533 1531 1530',
  '1647 1641 1634 1629 1623 1617 1611 1609 1604 1598 1597 1595 1588 1586 1585 1584 1580 1575 1575 1575 1575 1574 1574 1575 1573 1574 1571 1570 1568 1565 1564 1562 1560 1558 1555 1553 1550 1549 1548 1547 1545 1544 1542 1541 1540 1538 1538 1537 1536 1536 1535 1534 1533 1532 1530',
].map(row => row.split(' ').map(Number));

const clamp = x => Math.min(1, Math.max(0, x));
function height(x,z) {
  const n = samples.length-1;
  const u = clamp(.5+x/width)*n, v = clamp(.5+z/depth)*n;
  const i = Math.min(n-1,Math.floor(u)), j = Math.min(n-1,Math.floor(v));
  const lerp = row => row[i] + (row[i+1]-row[i])*(u-i);
  return lerp(samples[j])*(1-v+j) + lerp(samples[j+1])*(v-j);
}

// The cap and skirt meet the same boundary vertices as the relief.
function relief(out,d,base,ground,surface) {
  const n = [12,30,66,144][d];
  // Interpolate coarse surface classes in local east/south metres.
  // EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
  // (Contains modified Copernicus Sentinel data 2016), CC BY 4.0.
  const coverMap='rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr', size=42;
  const sampleTone=(x,z,tone)=>{
    const u=clamp(.5+x/5440)*size-.5,v=clamp(.5+z/5440)*size-.5;
    const i=Math.floor(u),j=Math.floor(v);
    const at=(a,b)=>{
      if(a<0||b<0||a>=size||b>=size)return tone;
      const c=coverMap[b*size+a];
      return c==='g'?rgb('375831'):c==='r'?rgb('ad5535'):c==='s'?rgb('c4a371'):c==='d'?rgb('595344'):tone;
    };
    return mix(mix(at(i,j),at(i+1,j),u-i),mix(at(i,j+1),at(i+1,j+1),u-i),v-j);
  };
  const face = (a,b,c) => {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3+site.elevation, z=(a[2]+b[2]+c[2])/3;
    // Triangle sizes vary at breaklines. Normalize by the projected area of this face.
    const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]);
    const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const slope=Math.hypot(dx,dz)/Math.abs((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]));
    const [slot,color]=surface(x,y,z,slope);
    const baseColor=typeof color==='string'?rgb(color):color;
    const tone=mix('c5794d','904125',clamp((slope-.18)*1.7));
    const weight=/water|river|lake|foam|sea|surf|building|beacon/i.test(slot)?0:0.235*clamp((.84-Math.max(...baseColor))/.36);
    tri(out,slot,a,b,c,mix(baseColor,mix(tone,sampleTone(x,z,tone),.66),weight*1.43));
  };
  const rows = Array.from({length:n+1},(_,j)=>Array.from({length:n+1},(_,i)=>{
    const x=width*(i/n-.5), z=depth*(j/n-.5);
    return [x,ground(x,z,height(x,z))-site.elevation,z];
  }));
  // Compare both possible diagonals with a fresh center sample of the source
  // elevation field. Add a center vertex only where neither diagonal resolves the shape.
  // Boundary samples are unchanged, so the terrain skirt shares all of its edge vertices.
  const cells=[], limit=[44,80,1088,4160][d];
  const tolerance=Math.max(.015,Math.min(width,depth)/n*.009);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const a=rows[j][i],b=rows[j+1][i],c=rows[j+1][i+1],e=rows[j][i+1];
    const x=(a[0]+c[0])*.5,z=(a[2]+c[2])*.5;
    const y=ground(x,z,height(x,z))-site.elevation;
    const ac=Math.abs(y-(a[1]+c[1])*.5), be=Math.abs(y-(b[1]+e[1])*.5);
    cells.push({a,b,c,e,x,y,z,ac,be,error:Math.min(ac,be)});
  }
  cells.sort((a,b)=>b.error-a.error);
  for(const [j,{a,b,c,e,x,y,z,ac,be,error}] of cells.entries()){
    if(j<limit && error>tolerance){
      const m=[x,y,z];face(a,b,m);face(b,c,m);face(c,e,m);face(e,a,m);
    }else if(ac<be){face(a,b,c);face(c,e,a);}
    else{face(a,b,e);face(b,c,e);}
  }
  const floor=base-site.elevation, center=[0,floor,0], bed=Object.keys(surfaces)[0];
  const edge=(a,b)=>{
    const u=[a[0],floor,a[2]],v=[b[0],floor,b[2]],col=rgb(bedColor);
    tri(out,bed,a,b,v,col);tri(out,bed,a,v,u,col);tri(out,bed,u,v,center,col);
  };
  for(let i=0;i<n;i++){
    edge(rows[0][i],rows[0][i+1]);edge(rows[i][n],rows[i+1][n]);
    edge(rows[n][i+1],rows[n][i]);edge(rows[i+1][0],rows[i][0]);
  }
}

// Tilted elliptical cross-sections, with corresponding vertices through
// the profile so every fissure persists through several exposed beds.
function stack(out,d,box,profile,sideCount) {
  const [x,z,base,top,rx,rz,angle,lean,crest]=box;
  const n=sideCount[d], ca=Math.cos(angle),sa=Math.sin(angle);
  const levels=profile.filter((_,k)=>d || [0,2,4,6,8,profile.length-1].includes(k));
  const rings=levels.map(([t,scale],j)=>Array.from({length:n},(_,i)=>{
    const a=i*2*Math.PI/n;
    const seam=Math.sin(7*a+.03*x)+.83*Math.cos(11*a+.09*z)+.52*Math.cos(23*a+.02*z);
    const radius=scale*(1+.063*seam+.021*Math.sin(5*a+j*1.2));
    const u=rx*radius*Math.cos(a),v=rz*radius*Math.sin(a);
    const end=crest*(.18+.10*seam+.61*Math.abs(Math.sin(a))+.07*Math.cos(4*a));
    const y=base+(top-base)*(t-Math.pow(t,4)*end);
    return [x+u*ca-v*sa+lean*t,y-site.elevation,z+v*ca+u*sa];
  }));
  const cap=[x+lean,top-site.elevation,z],bottom=[x,base-site.elevation,z];
  for(let i=0;i<n;i++){
    const k=(i+1)%n;
    tri(out,'rock',bottom,rings[0][i],rings[0][k],rgb(bedColor));
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1][i],b=rings[j][i],c=rings[j][k],e=rings[j-1][k];
      const color=rgb(levels[j][2]).map(v=>v*(.98+.083*cover(a[0],a[2],rx*.57)));
      tri(out,'rock',a,b,c,color);tri(out,'rock',a,c,e,color);
    }
    const rim=rings[rings.length-1];
    tri(out,'cap',cap,rim[k],rim[i],rgb(capColor));
  }
}


// Blend continuous colours in world space. Two rotated, differently sized
// value-noise lattices soften the effects of height and local exposure.
function grain(x,z) {
  const hash=(a,b)=>{
    let h=Math.imul(a,0x9e3779b1)^Math.imul(b,0x85ebca77);
    h=Math.imul(h^(h>>>16),0x7feb352d);
    h=Math.imul(h^(h>>>15),0x846ca68b);
    return ((h^(h>>>16))>>>0)/2147483648-1;
  };
  const i=Math.floor(x), j=Math.floor(z);
  const smooth=t=>t*t*(3-2*t);
  const u=smooth(x-i), v=smooth(z-j);
  const row=k=>hash(i,k)*(1-u)+hash(i+1,k)*u;
  return row(j)*(1-v)+row(j+1)*v;
}
function cover(x,z,scale) {
  const u=x/scale,v=z/scale;
  return .7*grain(.84*u+.54*v+31,.84*v-.54*u-9)
    +.3*grain(1.65*u-2.07*v-14,2.07*u+1.65*v+23);
}
function mix(a,b,t) {
  const from=typeof a==='string'?rgb(a):a, to=typeof b==='string'?rgb(b):b;
  return from.map((v,i)=>v+(to[i]-v)*clamp(t));
}

const bedColor='96523b',capColor='d68e60';
const formations=[
  [-1153,-586,1585,1882,139,66,.75,6,.055],
  [-977,-463,1580,1817,44,36,.81,-8,.085],
  [1256,-416,1550,1898,138,65,-.68,-7,.045],
  [1080,-298,1552,1829,41,38,-.71,9,.109],
  [-282,553,1568,1892,212,151,.46,14,.051],
];
const profile=[
  [0,2.58,'975239'],[.135,2.06,'bf6e47'],[.29,1.51,'ad5332'],
  [.32,1.49,'803921'],[.374,1.23,'ca7451'],[.42,1.13,'914327'],
  [.59,1.06,'ad502d'],[.79,1.02,'b35c38'],[.88,.96,'97452b'],
  [.91,.98,'77402a'],[.964,.95,'bc6944'],[1,.91,'cd8258']
];
export function build(out,d){
  relief(out,d,1515,(x,z,h)=>{
    const limit=1630-x*.018;
    const corrugation=Math.sin(x*.027+z*.023)+Math.cos(x*.019-z*.046);
    return Math.min(h,limit)+clamp((h-1570)/55)*corrugation*2.8;
  },(x,y,z,slope)=>{
    const wash=cover(x+z*.48,z*.76,248);
    const clay=mix('af6243','d89360',.48+wash*.8+(y-1580)*.0023);
    return [slope>.24?'rock':'desert',mix(clay,'aa5737',slope*.81)];
  });
  for(const shape of formations) stack(out,d,shape,profile,[8,14,36,104]);
}


export const skyline = (out)=>build(out,0);
export const district = (out)=>build(out,1);
export const street = (out)=>build(out,2);
export const closeup = (out)=>build(out,3);
export const buildMaster = closeup;
